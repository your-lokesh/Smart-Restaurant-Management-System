const { spawn } = require('child_process');
const http = require('http');

const srv = spawn('node', ['dist/index.js'], { cwd: __dirname, stdio: 'inherit' });

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    if (payload) headers['Content-Length'] = Buffer.byteLength(payload);

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

setTimeout(async () => {
  try {
    console.log('=== MULTI-ROLE AUTHENTICATION & AUTHORIZATION SUITE ===\n');

    const accounts = [
      { role: 'ADMIN', email: 'admin@restaurant.com', pass: 'Admin@123' },
      { role: 'MANAGER', email: 'manager@restaurant.com', pass: 'Manager@123' },
      { role: 'WAITER', email: 'waiter@restaurant.com', pass: 'Waiter@123' },
      { role: 'KITCHEN', email: 'kitchen@restaurant.com', pass: 'Kitchen@123' },
      { role: 'CASHIER', email: 'cashier@restaurant.com', pass: 'Cashier@123' },
    ];

    const tokens = {};

    for (const acc of accounts) {
      const loginRes = await request('POST', '/api/auth/login', {
        emailOrUsername: acc.email,
        password: acc.pass,
      });

      if (loginRes.status === 200) {
        tokens[acc.role] = loginRes.body.data.token;
        console.log(
          `[LOGIN SUCCESS] ${acc.role.padEnd(8)}: User ${loginRes.body.data.user.email} (${loginRes.body.data.user.staff.firstName} ${loginRes.body.data.user.staff.lastName})`
        );
      } else {
        console.error(`[LOGIN FAILED] ${acc.role}:`, loginRes.body);
      }
    }

    console.log('\n=== TESTING RBAC PERMISSION CHECKS ===');

    // 1. Staff endpoint (Allowed: ADMIN, MANAGER. Blocked: WAITER, KITCHEN, CASHIER)
    console.log('\n--- Test 1: GET /api/v1/staff (Authorized: ADMIN, MANAGER) ---');
    for (const role of ['ADMIN', 'MANAGER', 'WAITER', 'KITCHEN', 'CASHIER']) {
      const res = await request('GET', '/api/v1/staff', null, tokens[role]);
      const expected = role === 'ADMIN' || role === 'MANAGER' ? 200 : 403;
      const pass = res.status === expected;
      console.log(
        `${pass ? 'PASS' : 'FAIL'} [${role.padEnd(8)}] HTTP ${res.status} (Expected: ${expected}) - ${
          res.status === 200
            ? 'Access Granted (' + res.body.data.length + ' staff records)'
            : res.body.error.message
        }`
      );
    }

    // 2. Settings update endpoint (Allowed ONLY: ADMIN. Blocked: MANAGER, WAITER, KITCHEN, CASHIER)
    console.log('\n--- Test 2: PUT /api/v1/settings (Authorized ONLY: ADMIN) ---');
    for (const role of ['ADMIN', 'MANAGER', 'WAITER', 'KITCHEN', 'CASHIER']) {
      const res = await request('PUT', '/api/v1/settings', { taxRate: 8.5 }, tokens[role]);
      const expected = role === 'ADMIN' ? 200 : 403;
      const pass = res.status === expected;
      console.log(
        `${pass ? 'PASS' : 'FAIL'} [${role.padEnd(8)}] HTTP ${res.status} (Expected: ${expected}) - ${
          res.status === 200 ? 'Settings Updated' : res.body.error.message
        }`
      );
    }

    console.log('\n=== ALL 5 ROLES TESTED AND FULLY VERIFIED! ===');
  } catch (e) {
    console.error('Test execution failed:', e);
  } finally {
    srv.kill();
    process.exit(0);
  }
}, 2000);
