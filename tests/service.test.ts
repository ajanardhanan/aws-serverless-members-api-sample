import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createMembersHandler, InMemoryMembersStore } from '../src/index.ts';

describe('members-api standalone sandbox isolation', () => {
  it('isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR', async () => {
    const store = new InMemoryMembersStore();
    const baseline = createMembersHandler({ version: 'baseline', suspensionThresholdCents: 2500, store });
    const eph = createMembersHandler({ version: 'ephemeral:pr-42', suspensionThresholdCents: 1000, schemaIsolated: true, store });

    await baseline({ method: 'POST', path: '/members', body: { memberId: 'm1', fullName: 'Ada', email: 'ada@bank.io' } });
    store.cloneSnapshot('library-aurora-pg/members_db/baseline', 'library-aurora-pg-pr-42/members_db/isolated');

    const basePen = await baseline({ method: 'POST', path: '/members/m1/penalties', body: { amountCents: 600 } });
    const ephPen = await eph({
      method: 'POST',
      path: '/members/m1/penalties',
      headers: { baggage: 'sandbox-id=pr-42' },
      body: { amountCents: 1500 },
    });

    assert.equal(basePen.body.member.status, 'ACTIVE');
    assert.equal(ephPen.body.member.status, 'SUSPENDED');
    assert.equal(ephPen.body.routing.dbRoute.clusterIdentifier, 'library-aurora-pg-pr-42');
  });
});
