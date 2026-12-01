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
  let socket = null;
  try {
    await waitForServer();
    console.log('================================================================');
    console.log('   AURA RESTAURANT OS - WAITER STATION & SERVICE REQUESTS TEST  ');
    console.log('================================================================\n');

    // 1. Authenticate Staff: Waiter, Kitchen, Admin
    console.log('--- 1. STAFF AUTHENTICATION ---');
    const waiterLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'waiter@restaurant.com',
      password: 'Waiter@123',
    });
    if (waiterLogin.status !== 200) throw new Error('Waiter login failed: ' + JSON.stringify(waiterLogin.body));
    const waiterToken = waiterLogin.body.data.token;
    console.log('✅ Floor Server Authenticated:', waiterLogin.body.data.user.email, `(${waiterLogin.body.data.user.role})`);

    const kitchenLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'kitchen@restaurant.com',
      password: 'Kitchen@123',
    });
    const kitchenToken = kitchenLogin.body.data.token;

    const adminLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'admin@restaurant.com',
      password: 'Admin@123',
    });
    const adminToken = adminLogin.body.data.token;

    // 2. Connect Real-time Socket.IO Waiter Station Terminal
    console.log('\n--- 2. REAL-TIME SOCKET.IO WAITER TERMINAL ---');
    socket = io('http://127.0.0.1:5000', {
      transports: ['websocket'],
    });

    await new Promise((resolve, reject) => {
      socket.on('connect', () => {
        console.log(`✅ Waiter Station Socket Connected! Socket ID: ${socket.id}`);
        resolve();
      });
      socket.on('connect_error', reject);
      setTimeout(() => reject(new Error('Socket connection timed out')), 4000);
    });

    // Capture real-time events
    const capturedCreatedRequests = [];
    socket.on('service:request_created', (data) => {
      console.log(`⚡ [Socket.IO Event] 'service:request_created': Type=${data.requestType}, Table #${data.tableNumber}`);
      capturedCreatedRequests.push(data);
    });

    const capturedUpdatedRequests = [];
    socket.on('service:request_updated', (data) => {
      console.log(`⚡ [Socket.IO Event] 'service:request_updated': ID=${data.id}, Status=${data.status}`);
      capturedUpdatedRequests.push(data);
    });

    const capturedStatusUpdates = [];
    socket.on('order:status_updated', (data) => {
      console.log(`⚡ [Socket.IO Event] 'order:status_updated': Order #${data.orderNumber} -> ${data.status}`);
      capturedStatusUpdates.push(data);
    });

    // 3. Retrieve Table & Menu for customer interaction
    console.log('\n--- 3. RETRIEVE ACTIVE TABLE ---');
    const tablesRes = await request('GET', '/api/v1/tables', null, adminToken);
    if (!tablesRes.body.data || tablesRes.body.data.length === 0) throw new Error('No tables found');
    const testTable = tablesRes.body.data[0];
    console.log(`✅ Target Table: #${testTable.tableNumber} (${testTable.section}, Capacity: ${testTable.capacity})`);

    // 4. Customer Submits Assistance Request (WATER)
    console.log('\n--- 4. CUSTOMER ASSISTANCE: WATER REFILL REQUEST ---');
    const waterReq = await request('POST', '/api/v1/customer/assistance', {
      tableId: testTable.id,
      requestType: 'WATER',
      notes: 'Chilled sparkling water with lemon slices, please.',
    });
    if (waterReq.status !== 201) throw new Error('Failed to create water request: ' + JSON.stringify(waterReq.body));
    const createdReq = waterReq.body.data;
    console.log(`✅ Customer Assistance Request Created: ID=${createdReq.id}, Status=${createdReq.status}`);

    // Wait for Socket.IO broadcast
    await new Promise((r) => setTimeout(r, 600));
    const matchedSocketReq = capturedCreatedRequests.find((r) => r.id === createdReq.id);
    if (!matchedSocketReq) throw new Error('Socket.IO did not receive service:request_created event!');
    console.log(`✅ Socket.IO Broadcast Verified: Table #${matchedSocketReq.tableNumber} requested ${matchedSocketReq.requestType}`);

    // 5. Floor Server Views Pending Requests
    console.log('\n--- 5. WAITER QUERIES ACTIVE REQUESTS QUEUE ---');
    const pendingReqs = await request('GET', '/api/v1/waiter/requests?status=ACTIVE', null, waiterToken);
    if (pendingReqs.status !== 200) throw new Error('Failed to fetch requests: ' + JSON.stringify(pendingReqs.body));
    const activeList = pendingReqs.body.data;
    const foundInActive = activeList.find((r) => r.id === createdReq.id);
    if (!foundInActive) throw new Error('Newly created request not found in ACTIVE requests queue');
    console.log(`✅ Request Queue Verified: Found pending request #${foundInActive.id} (${foundInActive.requestType})`);

    // 6. Floor Server Acknowledges Request
    console.log('\n--- 6. WAITER ACKNOWLEDGES REQUEST ---');
    const ackRes = await request('PATCH', `/api/v1/waiter/requests/${createdReq.id}`, { status: 'ACKNOWLEDGED' }, waiterToken);
    if (ackRes.status !== 200) throw new Error('Failed to acknowledge request: ' + JSON.stringify(ackRes.body));
    console.log(`✅ Request Acknowledged: Status=${ackRes.body.data.status}, Server Assigned=${ackRes.body.data.assignedStaff?.name}`);

    await new Promise((r) => setTimeout(r, 600));
    const matchedAckSocket = capturedUpdatedRequests.find((r) => r.id === createdReq.id && r.status === 'ACKNOWLEDGED');
    if (!matchedAckSocket) throw new Error('Socket.IO did not receive service:request_updated for ACKNOWLEDGED');
    console.log(`✅ Socket.IO Broadcast Verified for ACKNOWLEDGED status!`);

    // 7. Floor Server Resolves Request
    console.log('\n--- 7. WAITER RESOLVES REQUEST ---');
    const resolveRes = await request('PATCH', `/api/v1/waiter/requests/${createdReq.id}`, { status: 'RESOLVED' }, waiterToken);
    if (resolveRes.status !== 200) throw new Error('Failed to resolve request: ' + JSON.stringify(resolveRes.body));
    if (!resolveRes.body.data.resolvedAt) throw new Error('resolvedAt timestamp was not set on resolution');
    console.log(`✅ Request Successfully Resolved at: ${resolveRes.body.data.resolvedAt}`);

    await new Promise((r) => setTimeout(r, 600));
    const matchedResSocket = capturedUpdatedRequests.find((r) => r.id === createdReq.id && r.status === 'RESOLVED');
    if (!matchedResSocket) throw new Error('Socket.IO did not receive service:request_updated for RESOLVED');
    console.log(`✅ Socket.IO Broadcast Verified for RESOLVED status!`);

    // 8. Customer Submits Call Waiter Assistance Request
    console.log('\n--- 8. CUSTOMER CALL WAITER REQUEST ---');
    const callWaiterReq = await request('POST', '/api/v1/customer/assistance', {
      tableId: testTable.id,
      requestType: 'CALL_WAITER',
      notes: 'Ready to order dessert course.',
    });
    if (callWaiterReq.status !== 201) throw new Error('Call waiter request failed');
    console.log(`✅ Call Waiter Request Created: ID=${callWaiterReq.body.data.id}`);

    // Waiter resolves call directly
    const resolveCallRes = await request(
      'PATCH',
      `/api/v1/waiter/requests/${callWaiterReq.body.data.id}`,
      { status: 'RESOLVED' },
      waiterToken
    );
    if (resolveCallRes.status !== 200) throw new Error('Resolve call waiter request failed');
    console.log(`✅ Call Waiter Request Resolved directly by Floor Server`);

    // 9. End-to-End Order Pipeline -> Kitchen Ready -> Waiter Serve
    console.log('\n--- 9. ORDER LIFECYCLE TO SERVED: CUSTOMER -> KITCHEN -> WAITER ---');
    // Get menu items for table
    const menuRes = await request('GET', `/api/v1/customer/menu/${testTable.id}`);
    const availableItems = menuRes.body.data.items.filter((i) => i.isAvailable);
    if (!availableItems || availableItems.length === 0) throw new Error('No menu items available for order');
    const testItem = availableItems[0];

    // Customer places order
    const placeOrderRes = await request('POST', '/api/v1/customer/order', {
      tableId: testTable.id,
      customerName: 'Marcus Aurelius',
      specialNotes: 'Priority table serving',
      items: [
        {
          menuItemId: testItem.id,
          quantity: 2,
          specialNotes: 'Crispy preparation',
        },
      ],
    });
    if (placeOrderRes.status !== 201) throw new Error('Failed to place order: ' + JSON.stringify(placeOrderRes.body));
    const activeOrder = placeOrderRes.body.data;
    console.log(`✅ Order Placed: #${activeOrder.orderNumber} (ID: ${activeOrder.id})`);

    // Kitchen progresses order: NEW -> ACCEPTED -> PREPARING -> READY
    await request('PATCH', `/api/v1/kitchen/orders/${activeOrder.id}/status`, { status: 'ACCEPTED' }, kitchenToken);
    await request('PATCH', `/api/v1/kitchen/orders/${activeOrder.id}/status`, { status: 'PREPARING' }, kitchenToken);
    const readyRes = await request('PATCH', `/api/v1/kitchen/orders/${activeOrder.id}/status`, { status: 'READY' }, kitchenToken);
    if (readyRes.status !== 200) throw new Error('Failed to mark order READY: ' + JSON.stringify(readyRes.body));
    console.log(`✅ Kitchen marked Order #${activeOrder.orderNumber} as READY!`);

    // Floor Server views tables overview
    const tablesOverview = await request('GET', '/api/v1/waiter/tables', null, waiterToken);
    if (tablesOverview.status !== 200) throw new Error('Failed to fetch waiter tables overview');
    const targetTableOverview = tablesOverview.body.data.find((t) => t.id === testTable.id);
    if (!targetTableOverview) throw new Error('Target table not in waiter tables overview');
    const readyOrderInOverview = targetTableOverview.activeOrders.find((o) => o.id === activeOrder.id);
    if (!readyOrderInOverview || readyOrderInOverview.status !== 'READY') {
      throw new Error('Order not found with READY status in table overview');
    }
    console.log(`✅ Waiter Table Overview displays Order #${activeOrder.orderNumber} with Kitchen Status: READY!`);

    // Waiter marks order SERVED
    const serveRes = await request('PATCH', `/api/v1/waiter/orders/${activeOrder.id}/serve`, {}, waiterToken);
    if (serveRes.status !== 200) throw new Error('Failed to mark order SERVED: ' + JSON.stringify(serveRes.body));
    if (serveRes.body.data.status !== 'SERVED') {
      throw new Error(`Expected order status SERVED, got: ${serveRes.body.data.status}`);
    }
    console.log(`✅ Waiter marked Order #${activeOrder.orderNumber} as SERVED!`);

    await new Promise((r) => setTimeout(r, 600));
    const servedSocketEvt = capturedStatusUpdates.find((e) => e.orderId === activeOrder.id && e.status === 'SERVED');
    if (!servedSocketEvt) throw new Error('Socket.IO did not receive order:status_updated with SERVED status');
    console.log(`✅ Socket.IO Broadcast Verified: Order #${activeOrder.orderNumber} status -> SERVED!`);

    // 10. Waiter Telemetry Stats
    console.log('\n--- 10. WAITER TELEMETRY STATS ---');
    const statsRes = await request('GET', '/api/v1/waiter/stats', null, waiterToken);
    if (statsRes.status !== 200) throw new Error('Failed to get waiter stats: ' + JSON.stringify(statsRes.body));
    console.log('✅ Waiter Shift Telemetry:', statsRes.body.data);

    console.log('\n================================================================');
    console.log('🎉 ALL VERSION 7 WAITER & CUSTOMER ASSISTANCE TESTS PASSED! 🎉');
    console.log('================================================================\n');

    if (socket) socket.disconnect();
    srv.kill('SIGTERM');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILED:', err.message);
    if (socket) socket.disconnect();
    srv.kill('SIGKILL');
    process.exit(1);
  }
}, 1000);
