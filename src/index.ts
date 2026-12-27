import {
  parseSandboxId,
  resolveRedisKey,
  resolveRelationalTarget,
  runWithSandboxContext,
} from './lib/drydock-routing/index.ts';

export interface MemberRecord {
  memberId: string;
  fullName: string;
  email: string;
  tier: 'STANDARD' | 'PREMIUM';
  maxLoans: number;
  fineBalanceCents: number;
  status: 'ACTIVE' | 'SUSPENDED';
  servedByVersion: string;
}

export interface MembersStore {
  getMember(dbKey: string, memberId: string): MemberRecord | undefined;
  putMember(dbKey: string, member: MemberRecord): void;
  cacheGet(redisKey: string): MemberRecord | undefined;
  cacheSet(redisKey: string, member: MemberRecord): void;
  cacheDelete(redisKey: string): void;
}

export class InMemoryMembersStore implements MembersStore {
  public readonly db = new Map<string, Map<string, MemberRecord>>();
  public readonly redis = new Map<string, MemberRecord>();

  getMember(dbKey: string, memberId: string): MemberRecord | undefined {
    return this.db.get(dbKey)?.get(memberId);
  }
  putMember(dbKey: string, member: MemberRecord): void {
    if (!this.db.has(dbKey)) this.db.set(dbKey, new Map());
    this.db.get(dbKey)!.set(member.memberId, member);
  }
  cacheGet(redisKey: string): MemberRecord | undefined {
    return this.redis.get(redisKey);
  }
  cacheSet(redisKey: string, member: MemberRecord): void {
    this.redis.set(redisKey, member);
  }
  cacheDelete(redisKey: string): void {
    this.redis.delete(redisKey);
  }
  /** Simulates AWS Aurora Fast Clone (point-in-time copy-on-write snapshot at sandbox creation). */
  cloneSnapshot(sourceDbKey: string, targetDbKey: string): void {
    const src = this.db.get(sourceDbKey);
    const cloned = new Map<string, MemberRecord>();
    if (src) {
      for (const [k, v] of src.entries()) cloned.set(k, { ...v });
    }
    this.db.set(targetDbKey, cloned);
  }
}

export interface MembersServiceConfig {
  version: string; // 'baseline' or 'ephemeral:pr-42'
  suspensionThresholdCents?: number; // Allows PRs to test changed policy!
  schemaIsolated?: boolean;
  store?: MembersStore;
}

/**
 * Core Members API router compatible with BOTH AWS Lambda (API Gateway) and EKS HTTP servers.
 * Demonstrates:
 *   - W3C baggage `sandbox-id` extraction
 *   - Tier 1 Redis key-prefix namespacing (`<sandbox-id>:member:<id>`)
 *   - Tier 1 logical tenant vs. Tier 2 Aurora Fast Clone targeting
 */
export function createMembersHandler(config: MembersServiceConfig) {
  const store = config.store ?? new InMemoryMembersStore();
  const threshold = config.suspensionThresholdCents ?? 2500; // $25.00 default

  return async function handle(req: {
    method: string;
    path: string;
    headers?: Record<string, string | undefined>;
    body?: any;
  }): Promise<{ statusCode: number; headers: Record<string, string>; body: any }> {
    const sandboxId = parseSandboxId(req.headers ?? {});
    const isolatedDatabases = config.schemaIsolated ? ['members_db'] : [];

    return runWithSandboxContext({ sandboxId, isolatedDatabases }, async () => {
      const dbRoute = resolveRelationalTarget('aurora-postgres', 'library-aurora-pg', 'members_db');
      const dbKey = `${dbRoute.clusterIdentifier}/${dbRoute.databaseName}/${dbRoute.tenantPrefix ?? (sandboxId ? 'isolated' : 'baseline')}`;

      const getMatch = req.path.match(/^\/members\/([^/]+)$/);
      const penaltyMatch = req.path.match(/^\/members\/([^/]+)\/penalties$/);

      // POST /members
      if (req.method === 'POST' && req.path === '/members') {
        const { memberId, fullName, email, tier = 'STANDARD' } = req.body ?? {};
        if (!memberId || !fullName || !email) {
          return { statusCode: 400, headers: {}, body: { message: 'memberId, fullName, and email are required' } };
        }
        const record: MemberRecord = {
          memberId,
          fullName,
          email,
          tier,
          maxLoans: tier === 'PREMIUM' ? 10 : 5,
          fineBalanceCents: 0,
          status: 'ACTIVE',
          servedByVersion: config.version,
        };
        store.putMember(dbKey, record);
        store.cacheSet(resolveRedisKey(`member:${memberId}`), record);
        return {
          statusCode: 201,
          headers: { 'x-served-by': config.version, 'x-db-tier': dbRoute.tier },
          body: { member: record, routing: { dbRoute, redisKey: resolveRedisKey(`member:${memberId}`) } },
        };
      }

      // GET /members/{memberId}
      if (req.method === 'GET' && getMatch) {
        const memberId = decodeURIComponent(getMatch[1]);
        const redisKey = resolveRedisKey(`member:${memberId}`);
        let member = store.cacheGet(redisKey);
        let cacheHit = true;

        if (!member) {
          cacheHit = false;
          member = store.getMember(dbKey, memberId) ?? store.getMember('library-aurora-pg/members_db/baseline', memberId);
          if (member) store.cacheSet(redisKey, { ...member, servedByVersion: config.version });
        }

        if (!member) {
          return { statusCode: 404, headers: { 'x-served-by': config.version }, body: { message: 'Member not found' } };
        }

        return {
          statusCode: 200,
          headers: {
            'x-served-by': config.version,
            'x-cache': cacheHit ? 'HIT' : 'MISS',
            'x-db-tier': dbRoute.tier,
          },
          body: {
            ...member,
            servedByVersion: config.version,
            routing: { sandboxId: sandboxId ?? 'baseline', dbRoute, redisKey, cacheHit },
          },
        };
      }

      // POST /members/{memberId}/penalties
      if (req.method === 'POST' && penaltyMatch) {
        const memberId = decodeURIComponent(penaltyMatch[1]);
        const amountCents = Number(req.body?.amountCents ?? 0);
        if (amountCents <= 0) {
          return { statusCode: 400, headers: {}, body: { message: 'amountCents must be positive' } };
        }
        const existing =
          store.getMember(dbKey, memberId) ??
          store.getMember('library-aurora-pg/members_db/baseline', memberId);
        if (!existing) {
          return { statusCode: 404, headers: { 'x-served-by': config.version }, body: { message: 'Member not found' } };
        }

        const nextBalance = existing.fineBalanceCents + amountCents;
        const updated: MemberRecord = {
          ...existing,
          fineBalanceCents: nextBalance,
          status: nextBalance >= threshold ? 'SUSPENDED' : 'ACTIVE',
          servedByVersion: config.version,
        };
        store.putMember(dbKey, updated);
        store.cacheDelete(resolveRedisKey(`member:${memberId}`));

        return {
          statusCode: 200,
          headers: { 'x-served-by': config.version, 'x-db-tier': dbRoute.tier },
          body: {
            member: updated,
            suspensionThresholdCents: threshold,
            routing: { sandboxId: sandboxId ?? 'baseline', dbRoute },
          },
        };
      }

      return { statusCode: 404, headers: {}, body: { message: `Unknown route ${req.method} ${req.path}` } };
    });
  };
}

// AWS Lambda API Gateway entry point
const defaultHandler = createMembersHandler({
  version: process.env.SANDBOX_ID ? `ephemeral:${process.env.SANDBOX_ID}` : 'baseline',
});

export async function handler(event: any) {
  const result = await defaultHandler({
    method: event.httpMethod,
    path: event.path,
    headers: event.headers,
    body: event.body ? JSON.parse(event.body) : undefined,
  });
  return {
    statusCode: result.statusCode,
    headers: { 'Content-Type': 'application/json', ...result.headers },
    body: JSON.stringify(result.body),
  };
}

// =============================================================================
// LIB-208: Scheduled Recall & Branch Maintenance Closure (Forced Early Return + Bulk Due-Date Extension (aws-serverless-members-api-sample)
// =============================================================================
export interface LIB208PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface LIB208PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateLIB208Policy(input: LIB208PolicyInput): LIB208PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'LIB-208',
    repo: 'aws-serverless-members-api-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// LIB-305: Overdue Loan Late-Fee Notification & Member Suspension (aws-serverless-members-api-sample)
// =============================================================================
export interface LIB305PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface LIB305PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateLIB305Policy(input: LIB305PolicyInput): LIB305PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'LIB-305',
    repo: 'aws-serverless-members-api-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// RFC-2026-021: Book Availability & Reservation Locking (aws-serverless-members-api-sample)
// =============================================================================
export interface RFC2026021PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface RFC2026021PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateRFC2026021Policy(input: RFC2026021PolicyInput): RFC2026021PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'RFC-2026-021',
    repo: 'aws-serverless-members-api-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// RFC-2026-023: Waitlist Holds & Pickup Reservation (aws-serverless-members-api-sample)
// =============================================================================
export interface RFC2026023PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface RFC2026023PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateRFC2026023Policy(input: RFC2026023PolicyInput): RFC2026023PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'RFC-2026-023',
    repo: 'aws-serverless-members-api-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// LIB-208: Recall & Extension Orchestration (aws-serverless-members-api-sample)
// =============================================================================
export interface LIB208PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface LIB208PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateLIB208Policy(input: LIB208PolicyInput): LIB208PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'LIB-208',
    repo: 'aws-serverless-members-api-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// LIB-209: Damaged-Item Incident Reporting, Replacement Fee Assessment & Book Retirement (aws-serverless-members-api-sample)
// =============================================================================
export interface LIB209PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface LIB209PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateLIB209Policy(input: LIB209PolicyInput): LIB209PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'LIB-209',
    repo: 'aws-serverless-members-api-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}
