/**
 * Smoke tests against a running server (default http://127.0.0.1:3000).
 * Usage: node scripts/api-smoke-test.mjs
 */
const BASE = process.env.API_BASE || 'http://127.0.0.1:3000';

let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('OK  ', name);
  } catch (err) {
    failed += 1;
    console.error('FAIL', name, '-', err.message || err);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

async function json(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(opts.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { res, body };
}

await check('health', async () => {
  const { res, body } = await json('/api/health');
  assert(res.ok && body.ok, 'health not ok');
});

await check('public careers list', async () => {
  const { res, body } = await json('/api/careers');
  assert(res.ok && Array.isArray(body.data), 'careers shape');
});

await check('public insights published only', async () => {
  const { res, body } = await json('/api/insights');
  assert(res.ok && Array.isArray(body.data), 'insights shape');
});

await check('enquiry honeypot accepted without store side-effect visible', async () => {
  const { res, body } = await json('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Bot',
      email: 'bot@example.com',
      business_division: 'x',
      enquiry_type: 'General',
      subject: 'Spam subject here',
      message: 'This is a honeypot spam message that is long enough',
      privacy_accepted: true,
      website: 'http://spam.example',
    }),
  });
  assert(res.status === 201, 'honeypot should look successful');
  assert(body.data?.id === 0, 'honeypot id should be 0');
});

await check('admin without cookie is 401', async () => {
  const { res } = await json('/api/admin/dashboard');
  assert(res.status === 401, 'expected 401');
});

await check('login rejects bad password generically', async () => {
  const { res, body } = await json('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'nobody@example.com', password: 'wrong-password' }),
  });
  assert(res.status === 401, 'expected 401');
  assert(body.error || body.message, 'error message present');
});

await check('register creates low-privilege user', async () => {
  const email = `smoke_${Date.now()}@example.com`;
  // Ephemeral test credential — not a real secret
  const password = `Smoke_${Date.now()}_Aa1!`;
  const { res, body } = await json('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Smoke User',
      email,
      password,
      acceptTerms: true,
      termsVersion: '1.0',
      privacyVersion: '1.0',
    }),
  });
  assert(res.status === 201, `register failed: ${JSON.stringify(body)}`);
  assert(body.user?.capabilities, 'capabilities present');
  const elevated = (body.user.capabilities || []).some((c) =>
    ['users.manage', 'roles.manage', 'settings.manage'].includes(c)
  );
  assert(!elevated, 'registered user must not get elevated caps');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
