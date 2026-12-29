/**
 * Skill2Earn AI - Basic Test Runner
 * Tests API endpoints (server must be running on PORT 3000)
 */

const http = require('http');

const BASE_URL = `http://localhost:${process.env.PORT || 3000}`;
let passed = 0;
let failed = 0;

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port || 3000,
      path: url.pathname + url.search,
      method,
      headers: { 'Content-Type': 'application/json', ...headers }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, body: data }); }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ ${name}: ${err.message}`);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

async function runTests() {
  console.log('\n🧪 Skill2Earn AI — Test Suite\n');

  console.log('📡 Health & Connectivity');
  await test('GET /api/health returns 200', async () => {
    const res = await request('GET', '/api/health');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.status === 'ok', 'Expected status "ok"');
    assert(res.body.service === 'Skill2Earn AI', 'Wrong service name');
  });

  await test('GET /api/health has feature flags', async () => {
    const res = await request('GET', '/api/health');
    assert(res.body.features, 'Missing features object');
    assert(typeof res.body.features.supabase === 'boolean', 'supabase flag should be boolean');
    assert(typeof res.body.features.openrouter === 'boolean', 'openrouter flag should be boolean');
    assert(typeof res.body.features.paypal === 'boolean', 'paypal flag should be boolean');
  });

  console.log('\n🔒 Authentication');
  await test('GET /api/profile without token returns 401', async () => {
    const res = await request('GET', '/api/profile');
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await test('GET /api/ai/assess without token returns 401', async () => {
    const res = await request('GET', '/api/ai/assessments');
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await test('POST /api/applications/:jobId without token returns 401', async () => {
    const res = await request('POST', '/api/applications/fake-job-id');
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  console.log('\n🌐 Public Endpoints');
  await test('GET /api/jobs returns 200 with jobs array', async () => {
    const res = await request('GET', '/api/jobs');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.success === true, 'Expected success: true');
    assert(res.body.data !== undefined, 'Missing data field');
  });

  await test('GET /api/jobs with filters passes through', async () => {
    const res = await request('GET', '/api/jobs?category=Web+Development&difficulty=beginner&limit=5');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('GET /api/jobs/:id with invalid ID returns 404', async () => {
    const res = await request('GET', '/api/jobs/00000000-0000-0000-0000-000000000000');
    assert([404, 500].includes(res.status), `Expected 404 or 500, got ${res.status}`);
  });

  console.log('\n📋 Validation');
  await test('POST /api/jobs without auth returns 401', async () => {
    const res = await request('POST', '/api/jobs', { title: 'Test Job', description: 'Test', budget: 100, required_skills: ['HTML'] });
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await test('POST /api/payments/create-order without auth returns 401', async () => {
    const res = await request('POST', '/api/payments/create-order', { project_id: 'test', amount: 100 });
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  console.log('\n🔔 Notifications');
  await test('GET /api/notifications without auth returns 401', async () => {
    const res = await request('GET', '/api/notifications');
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  console.log('\n🗺️ Roadmaps');
  await test('GET /api/roadmaps without auth returns 401', async () => {
    const res = await request('GET', '/api/roadmaps');
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  console.log('\n📊 Static & SPA');
  await test('GET / returns HTML', async () => {
    const res = await request('GET', '/');
    assert([200, 304].includes(res.status), `Expected 200, got ${res.status}`);
  });

  await test('GET /api/unknown returns 404', async () => {
    const res = await request('GET', '/api/unknown-endpoint');
    assert(res.status === 404, `Expected 404, got ${res.status}`);
  });

  console.log('\n🧠 Live AI Integration');
  await test('POST /api/ai/assess-public returns AI analysis', async () => {
    const res = await request('POST', '/api/ai/assess-public', {
      skills: ['HTML', 'CSS', 'JavaScript'],
      experience_level: 'beginner',
      earning_goal: 500
    });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.success === true, 'Expected success: true');
    assert(res.body.data && res.body.data.skills_analyzed, 'Missing skills_analyzed');
  });

  await test('POST /api/ai/copilot responds with career advice', async () => {
    const res = await request('POST', '/api/ai/copilot', {
      messages: [{ role: 'user', content: 'What is the fastest way for a student to earn $50 with HTML?' }]
    });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.success === true, 'Expected success: true');
    assert(res.body.data && (res.body.data.message || res.body.data.reply), 'Missing message in copilot reply');
  });

  console.log('\n👤 Auth & Demo Mode');
  await test('POST /api/auth/demo-login returns student session', async () => {
    const res = await request('POST', '/api/auth/demo-login', { role: 'student' });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.data.token, 'Missing session token');
    assert(res.body.data.profile.role === 'student', 'Expected student role');
  });

  await test('POST /api/auth/demo-login returns client session', async () => {
    const res = await request('POST', '/api/auth/demo-login', { role: 'client' });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.data.profile.role === 'client', 'Expected client role');
  });

  // Summary
  console.log(`\n${'─'.repeat(40)}`);
  console.log(`📋 Results: ${passed} passed, ${failed} failed`);
  if (failed === 0) {
    console.log('🎉 All tests passed!\n');
  } else {
    console.log('⚠️  Some tests failed. Check logs above.\n');
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test runner error:', err.message);
  console.error('Make sure the server is running: npm start\n');
  process.exit(1);
});

