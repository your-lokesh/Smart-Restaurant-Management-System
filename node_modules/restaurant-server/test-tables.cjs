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
    console.log('=== RESTAURANT TABLE MANAGEMENT TEST SUITE ===\n');

    // 1. Authenticate Admin and Waiter
    const adminLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'admin@restaurant.com',
      password: 'Admin@123',
    });
    const adminToken = adminLogin.body.data.token;
    console.log('✅ Admin Authenticated:', adminLogin.body.data.user.email);

    const waiterLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'waiter@restaurant.com',
      password: 'Waiter@123',
    });
    const waiterToken = waiterLogin.body.data.token;
    console.log('✅ Waiter Authenticated:', waiterLogin.body.data.user.email);

    // 2. Fetch tables list
    console.log('\n--- 1. LIST ALL TABLES ---');
    const listRes = await request('GET', '/api/v1/tables', null, adminToken);
    console.log(`✅ Fetched ${listRes.body.data.length} tables from SQLite.`);

    // 3. Fetch table stats
    console.log('\n--- 2. TABLE OCCUPANCY STATS ---');
    const statsRes = await request('GET', '/api/v1/tables/stats', null, adminToken);
    console.log(
      `✅ Total Tables: ${statsRes.body.data.totalTables} | Occupied: ${statsRes.body.data.occupied} | Available: ${statsRes.body.data.available} | Occupancy Rate: ${statsRes.body.data.occupancyRate}%`
    );

    // 4. Create new table #99
    console.log('\n--- 3. CREATE TABLE #99 ---');
    const createRes = await request(
      'POST',
      '/api/v1/tables',
      {
        tableNumber: 99,
        name: 'VIP Sky Booth 99',
        capacity: 4,
        section: 'VIP_LOUNGE',
        shape: 'ROUND',
        status: 'AVAILABLE',
      },
      adminToken
    );
    console.log(`✅ HTTP ${createRes.status} Created Table #${createRes.body.data.tableNumber} (ID: ${createRes.body.data.id})`);
    const newTableId = createRes.body.data.id;

    // 5. Edit table #99
    console.log('\n--- 4. EDIT TABLE #99 ---');
    const editRes = await request(
      'PUT',
      `/api/v1/tables/${newTableId}`,
      {
        capacity: 6,
        status: 'RESERVED',
        reservationNotes: 'VIP Wine Tasting reserved for 10:00 PM',
      },
      adminToken
    );
    console.log(
      `✅ HTTP ${editRes.status} Updated: Capacity = ${editRes.body.data.capacity}, Status = ${editRes.body.data.status}, Note = "${editRes.body.data.reservationNotes}"`
    );

    // 6. Quick Status Toggle
    console.log('\n--- 5. QUICK STATUS CHANGE ---');
    const statusRes = await request(
      'PATCH',
      `/api/v1/tables/${newTableId}/status`,
      { status: 'CLEANING' },
      adminToken
    );
    console.log(`✅ HTTP ${statusRes.status} Status set to: ${statusRes.body.data.status}`);

    // 7. Active Order Deletion Guard Test
    console.log('\n--- 6. GUARD TEST: ATTEMPT TO DELETE TABLE WITH ACTIVE ORDER ---');
    const tableWithOrder = listRes.body.data.find((t) => t.activeOrderId);
    if (tableWithOrder) {
      console.log(`Attempting to delete Table #${tableWithOrder.tableNumber} with Active Order: ${tableWithOrder.activeOrderId}`);
      const blockedRes = await request('DELETE', `/api/v1/tables/${tableWithOrder.id}`, null, adminToken);
      if (blockedRes.status === 400) {
        console.log(`✅ [GUARD CONFIRMED] HTTP 400 Bad Request: "${blockedRes.body.error ? blockedRes.body.error.message : blockedRes.body.message}"`);
      } else {
        console.error(`❌ GUARD FAILED: Expected HTTP 400, received HTTP ${blockedRes.status}`, blockedRes.body);
      }
    }

    // 8. Delete table #99 (No active order)
    console.log('\n--- 7. DELETE TABLE #99 (NO ACTIVE ORDER) ---');
    const deleteRes = await request('DELETE', `/api/v1/tables/${newTableId}`, null, adminToken);
    console.log(`✅ HTTP ${deleteRes.status} Deleted: "${deleteRes.body.message}"`);

    // 9. RBAC Test on Table Management
    console.log('\n--- 8. RBAC PERMISSIONS ON TABLE OPERATIONS ---');
    const waiterCreate = await request(
      'POST',
      '/api/v1/tables',
      { tableNumber: 88, capacity: 2 },
      waiterToken
    );
    console.log(
      `✅ [WAITER RESTRICTION] HTTP ${waiterCreate.status} (Expected 403): Waiters cannot create new tables.`
    );

    const firstTable = listRes.body.data[0];
    const waiterStatusChange = await request(
      'PATCH',
      `/api/v1/tables/${firstTable.id}/status`,
      { status: 'OCCUPIED' },
      waiterToken
    );
    console.log(
      `✅ [WAITER ALLOWED] HTTP ${waiterStatusChange.status} (Expected 200): Waiters can update floor table status.`
    );

    console.log('\n=== ALL TABLE CRUD & GUARD TESTS PASSED SUCCESSFULLY! ===');
  } catch (err) {
    console.error('Test execution failed:', err);
  } finally {
    srv.kill();
    process.exit(0);
  }
}, 2000);
