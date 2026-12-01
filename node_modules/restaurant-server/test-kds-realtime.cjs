const { spawn } = require('child_process');
const http = require('http');
const { io } = require('socket.io-client');

const srv = spawn('node', ['dist/index.js'], { cwd: __dirname, stdio: 'inherit' });

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    if (payload) headers['Content-Length'] = Buffer.byteLength(payload);

    const req = http.request(
      {
        hostname: '127.0.0.1',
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

async function waitForServer(maxRetries = 25) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const res = await request('GET', '/api/health');
      if (res.status === 200) return true;
    } catch {
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  throw new Error('Server did not start in time');
}

setTimeout(async () => {
  try {
    await waitForServer();
    console.log('====================================================');
    console.log('   AURA RESTAURANT OS - REAL-TIME KDS TEST SUITE    ');
    console.log('====================================================\n');

    // 1. Authenticate Staff: Kitchen Chef & Admin
    console.log('--- 1. STAFF AUTHENTICATION ---');
    const kitchenLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'kitchen@restaurant.com',
      password: 'Kitchen@123',
    });
    if (kitchenLogin.status !== 200) throw new Error('Kitchen login failed');
    const kitchenToken = kitchenLogin.body.data.token;
    console.log('✅ Kitchen Chef Authenticated:', kitchenLogin.body.data.user.email);

    const adminLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'admin@restaurant.com',
      password: 'Admin@123',
    });
    const adminToken = adminLogin.body.data.token;

    // 2. Connect Real-time Socket.IO Kitchen Display Terminal
    console.log('\n--- 2. REAL-TIME SOCKET.IO TERMINAL CONNECTION ---');
    const socket = io('http://127.0.0.1:5000', {
      transports: ['websocket'],
    });

    await new Promise((resolve, reject) => {
      socket.on('connect', () => {
        console.log(`✅ KDS Terminal Socket Connected successfully! ID: ${socket.id}`);
        resolve();
      });
      socket.on('connect_error', reject);
      setTimeout(() => reject(new Error('Socket connection timed out')), 4000);
    });

    // 3. Set up event capture promises
    let capturedNewOrder = null;
    socket.on('order:new', (order) => {
      console.log(`⚡ [Socket.IO Broadcast] Incoming 'order:new': #${order.orderNumber} (Table #${order.tableNumber})`);
      capturedNewOrder = order;
    });

    const statusUpdatesReceived = [];
    socket.on('order:status_updated', (event) => {
      console.log(`⚡ [Socket.IO Broadcast] 'order:status_updated': #${event.orderNumber} -> ${event.status}`);
      statusUpdatesReceived.push(event);
    });

    // 4. Customer places a new order
    console.log('\n--- 3. CUSTOMER PLACES ORDER VIA QR CODE ---');
    const tablesRes = await request('GET', '/api/v1/tables', null, adminToken);
    const testTable = tablesRes.body.data.find((t) => t.tableNumber === 5) || tablesRes.body.data[0];

    const menuRes = await request('GET', `/api/v1/customer/menu/${testTable.id}`);
    const availableItems = menuRes.body.data.items.filter((i) => i.isAvailable);

    const orderPayload = {
      tableId: testTable.id,
      customerName: 'Vikram Mehta',
      specialNotes: 'Allergy: Shellfish. Please rush appetizers.',
      items: [
        {
          menuItemId: availableItems[0].id,
          quantity: 2,
          specialNotes: '[Spicy] Extra ginger and green chilies',
        },
        {
          menuItemId: availableItems[1].id,
          quantity: 1,
          specialNotes: '[Medium] Hot pan style',
        },
      ],
    };

    const placeRes = await request('POST', '/api/v1/customer/order', orderPayload);
    if (placeRes.status !== 201) throw new Error(`Place order failed: ${JSON.stringify(placeRes.body)}`);
    const createdOrder = placeRes.body.data;
    console.log(`✅ Order Created: #${createdOrder.orderNumber} (ID: ${createdOrder.id})`);

    // Wait for Socket.IO delivery
    await new Promise((r) => setTimeout(r, 600));

    if (!capturedNewOrder || capturedNewOrder.id !== createdOrder.id) {
      throw new Error(`Real-time 'order:new' event was not received by KDS socket terminal!`);
    }
    console.log(`✅ Verified Real-time Delivery to KDS: Order #${capturedNewOrder.orderNumber} with ${capturedNewOrder.items.length} items`);

    // 5. Query Active Kitchen Orders
    console.log('\n--- 4. QUERY ACTIVE KITCHEN PIPELINE ---');
    const activeOrdersRes = await request('GET', '/api/v1/kitchen/orders', null, kitchenToken);
    if (activeOrdersRes.status !== 200) throw new Error('Fetch kitchen orders failed');
    const activeOrderTicket = activeOrdersRes.body.data.find((o) => o.id === createdOrder.id);
    if (!activeOrderTicket) throw new Error('New order not found in active kitchen queue');
    console.log(`✅ Order found in Kitchen Queue: #${activeOrderTicket.orderNumber} | Status: ${activeOrderTicket.status} | Items: ${activeOrderTicket.items.length}`);

    // 6. Status Progression Step 1: NEW -> ACCEPTED
    console.log('\n--- 5. STATUS PROGRESSION: NEW -> ACCEPTED ---');
    const acceptRes = await request('PATCH', `/api/v1/kitchen/orders/${createdOrder.id}/status`, { status: 'ACCEPTED' }, kitchenToken);
    if (acceptRes.status !== 200) throw new Error('Accept order failed');
    console.log(`✅ Kitchen Accepted Order: Status = ${acceptRes.body.data.status}`);

    await new Promise((r) => setTimeout(r, 400));
    const lastAccepted = statusUpdatesReceived.find((e) => e.orderId === createdOrder.id && e.status === 'ACCEPTED');
    if (!lastAccepted) throw new Error('Socket.IO did not receive ACCEPTED status event');
    console.log('✅ Real-time Broadcast Confirmed: ACCEPTED event verified.');

    // 7. Status Progression Step 2: ACCEPTED -> PREPARING
    console.log('\n--- 6. STATUS PROGRESSION: ACCEPTED -> PREPARING ---');
    const prepRes = await request('PATCH', `/api/v1/kitchen/orders/${createdOrder.id}/status`, { status: 'PREPARING' }, kitchenToken);
    if (prepRes.status !== 200) throw new Error('Mark preparing failed');
    console.log(`✅ Kitchen In Preparation: Status = ${prepRes.body.data.status}`);

    await new Promise((r) => setTimeout(r, 400));
    const lastPrep = statusUpdatesReceived.find((e) => e.orderId === createdOrder.id && e.status === 'PREPARING');
    if (!lastPrep) throw new Error('Socket.IO did not receive PREPARING status event');
    console.log('✅ Real-time Broadcast Confirmed: PREPARING event verified.');

    // 8. Status Progression Step 3: PREPARING -> READY
    console.log('\n--- 7. STATUS PROGRESSION: PREPARING -> READY ---');
    const readyRes = await request('PATCH', `/api/v1/kitchen/orders/${createdOrder.id}/status`, { status: 'READY' }, kitchenToken);
    if (readyRes.status !== 200) throw new Error('Mark ready failed');
    console.log(`✅ Kitchen Plated & Ready for Server: Status = ${readyRes.body.data.status}`);

    await new Promise((r) => setTimeout(r, 400));
    const lastReady = statusUpdatesReceived.find((e) => e.orderId === createdOrder.id && e.status === 'READY');
    if (!lastReady) throw new Error('Socket.IO did not receive READY status event');
    console.log('✅ Real-time Broadcast Confirmed: READY event broadcast to Waiter & Floor Staff.');

    // 9. Query Kitchen Telemetry Stats
    console.log('\n--- 8. KITCHEN TELEMETRY METRICS ---');
    const statsRes = await request('GET', '/api/v1/kitchen/stats', null, kitchenToken);
    if (statsRes.status !== 200) throw new Error('Kitchen stats failed');
    console.log('✅ Live KDS Stats Telemetry:', statsRes.body.data);

    // 10. Bump / Serve Order
    console.log('\n--- 9. BUMP / SERVE ORDER ---');
    const servedRes = await request('PATCH', `/api/v1/kitchen/orders/${createdOrder.id}/status`, { status: 'SERVED' }, kitchenToken);
    if (servedRes.status !== 200) throw new Error('Mark served failed');
    console.log(`✅ Order Bumped: Status = ${servedRes.body.data.status}`);

    console.log('\n====================================================');
    console.log(' 🎉 ALL REAL-TIME KDS & SOCKET.IO TESTS PASSED!     ');
    console.log('====================================================\n');
    socket.disconnect();
    srv.kill();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Failure:', err);
    srv.kill();
    process.exit(1);
  }
}, 2500);
