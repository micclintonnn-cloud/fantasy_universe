import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3099';
const ADMIN_KEY = process.env.LORVIA_ADMIN_KEY || 'lorvia-dev-admin';

async function jsonPost(path, body, headers = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('LGL-011 consent validation rejects missing mandatory acknowledgements and allows optional marketing=false', async () => {
  const missingPrivacy = await jsonPost('/api/apply', {
    displayName: 'Consent Tester',
    email: 'consent-fail@example.com',
    age18Confirmed: true,
    fictionalCollectibleAcknowledged: true,
    membershipTermsAccepted: true,
    privacyNoticeAccepted: false,
    horizonDispatchOptIn: true,
  });
  assert.equal(missingPrivacy.status, 400);

  const validNoMarketing = await jsonPost('/api/apply', {
    displayName: 'First Explorer',
    email: 'explorer1@example.com',
    age18Confirmed: true,
    fictionalCollectibleAcknowledged: true,
    membershipTermsAccepted: true,
    privacyNoticeAccepted: true,
    horizonDispatchOptIn: false,
  });
  assert.equal(validNoMarketing.status, 201);
  assert.ok(validNoMarketing.data.application.devToken);

  // Verify email -> FE-00001
  const verifyRes = await jsonPost('/api/verify-email', {
    token: validNoMarketing.data.application.devToken,
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.data.explorer.foundingNumber, 'FE-00001');
  assert.equal(verifyRes.data.explorer.xp, 100);
  assert.ok(verifyRes.data.explorer.stamps.includes('Dawnreach Arrival'));

  // Re-opening the same verification link is idempotent and returns the same Explorer ID without duplicate allocation
  const reuseRes = await jsonPost('/api/verify-email', {
    token: validNoMarketing.data.application.devToken,
  });
  assert.equal(reuseRes.status, 200);
  assert.equal(reuseRes.data.explorer.explorerId, verifyRes.data.explorer.explorerId);
  assert.equal(reuseRes.data.explorer.foundingNumber, 'FE-00001');

  // Duplicate verified email must be rejected
  const dupApply = await jsonPost('/api/apply', {
    displayName: 'Dup Explorer',
    email: 'explorer1@example.com',
    age18Confirmed: true,
    fictionalCollectibleAcknowledged: true,
    membershipTermsAccepted: true,
    privacyNoticeAccepted: true,
  });
  assert.equal(dupApply.status, 409);

  // Self-referral must be rejected
  const selfRef = await jsonPost('/api/apply', {
    displayName: 'Self Ref',
    email: 'explorer1@example.com',
    age18Confirmed: true,
    fictionalCollectibleAcknowledged: true,
    membershipTermsAccepted: true,
    privacyNoticeAccepted: true,
    referralCode: verifyRes.data.explorer.referralCode,
  });
  assert.equal(selfRef.status, 409);
});

test('Concurrent First 100 Explorers allocation enforces cap at 100 with zero duplicates', async () => {
  // Apply 104 more explorers concurrently from distinct IPs (total 105 including explorer1)
  const applyPromises = [];
  for (let i = 2; i <= 105; i++) {
    applyPromises.push(
      jsonPost(
        '/api/apply',
        {
          displayName: `Voyager ${i}`,
          email: `voyager${i}@example.com`,
          age18Confirmed: true,
          fictionalCollectibleAcknowledged: true,
          membershipTermsAccepted: true,
          privacyNoticeAccepted: true,
          horizonDispatchOptIn: i % 2 === 0,
        },
        { 'x-forwarded-for': `10.0.0.${i}` }
      )
    );
  }
  const applyResults = await Promise.all(applyPromises);
  for (const r of applyResults) {
    assert.equal(r.status, 201);
  }

  // Verify all 104 concurrently
  const verifyResults = await Promise.all(
    applyResults.map((r) =>
      jsonPost('/api/verify-email', { token: r.data.application.devToken })
    )
  );

  const foundingNumbers = new Set(['FE-00001']);
  let nonFoundingCount = 0;

  for (const vr of verifyResults) {
    assert.equal(vr.status, 200);
    if (vr.data.explorer.foundingNumber) {
      assert.ok(
        !foundingNumbers.has(vr.data.explorer.foundingNumber),
        `Duplicate founding number: ${vr.data.explorer.foundingNumber}`
      );
      foundingNumbers.add(vr.data.explorer.foundingNumber);
    } else {
      assert.equal(vr.data.explorer.status, 'explorer');
      nonFoundingCount += 1;
    }
  }

  assert.equal(foundingNumbers.size, 100);
  assert.equal(nonFoundingCount, 5);

  const statsRes = await fetch(`${BASE_URL}/api/stats/founding`);
  const stats = await statsRes.json();
  assert.equal(stats.cap, 100);
  assert.equal(stats.claimed, 100);
  assert.equal(stats.remaining, 0);
});

test('Grievance LGL-010, Admin API, Privacy Toggle, and Account Closure work end-to-end', async () => {
  const grv = await jsonPost('/api/grievance', {
    name: 'Rilo Tester',
    email: 'rilo-grv@example.com',
    category: 'Privacy Request',
    description: 'Testing end-to-end LGL-010 grievance workflow and admin update.',
  });
  assert.equal(grv.status, 201);
  const caseRef = grv.data.grievance.caseReference;

  // Unauthorized admin call fails
  const unauthAdmin = await fetch(`${BASE_URL}/api/admin/overview`);
  assert.equal(unauthAdmin.status, 401);

  // Authorized admin call succeeds
  const adminRes = await fetch(`${BASE_URL}/api/admin/overview`, {
    headers: { 'x-admin-key': ADMIN_KEY },
  });
  assert.equal(adminRes.status, 200);
  const adminData = await adminRes.json();
  assert.equal(adminData.founding.claimed, 100);

  // Update grievance status
  const patchRes = await fetch(`${BASE_URL}/api/admin/overview`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': ADMIN_KEY },
    body: JSON.stringify({ caseReference: caseRef, status: 'investigating' }),
  });
  assert.equal(patchRes.status, 200);

  // Privacy toggle & account closure on LOR-E-00000001
  const toggleRes = await jsonPost('/api/explorer/privacy', {
    explorerId: 'LOR-E-00000001',
    horizonDispatchOptIn: true,
  });
  assert.equal(toggleRes.status, 200);

  const closeRes = await jsonPost('/api/explorer/privacy', {
    explorerId: 'LOR-E-00000001',
    requestAccountClosure: true,
  });
  assert.equal(closeRes.status, 200);
  assert.equal(closeRes.data.status, 'closed');

  const afterClose = await fetch(`${BASE_URL}/api/explorer/me?explorerId=LOR-E-00000001`);
  assert.equal(afterClose.status, 404);
});
