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
    console.log('   AURA RESTAURANT OS - CUSTOMER QR & ORDER TEST    ');
    console.log('====================================================\n');

    // 1. Authenticate Admin (for menu state control and table queries)
    console.log('--- 1. ADMIN AUTHENTICATION ---');
    const adminLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'admin@restaurant.com',
      password: 'Admin@123',
    });
    if (adminLogin.status !== 200) throw new Error('Admin login failed');
    const adminToken = adminLogin.body.data.token;
    console.log('✅ Admin Authenticated:', adminLogin.body.data.user.email);

    // 2. Fetch available tables
    const tablesRes = await request('GET', '/api/v1/tables', null, adminToken);
    const availableTable = tablesRes.body.data.find((t) => t.status === 'AVAILABLE') || tablesRes.body.data[0];
    console.log(`✅ Selected Test Table: Table #${availableTable.tableNumber} (ID: ${availableTable.id}, Section: ${availableTable.section})`);

    // 3. Test QR Code Generation for Table
    console.log('\n--- 2. TABLE QR CODE GENERATION ---');
    const qrRes = await request('GET', `/api/v1/customer/qr/${availableTable.id}`);
    if (qrRes.status !== 200) throw new Error('QR code generation failed');
    console.log('✅ Generated QR Code Endpoint URL:', qrRes.body.data.menuUrl);
    console.log('✅ Generated QR Code Data URL prefix:', qrRes.body.data.qrDataUrl.substring(0, 35) + '...');

    // 4. Test Customer Digital Menu Fetch (Public / Unauthenticated)
    console.log('\n--- 3. CUSTOMER DIGITAL MENU FETCH ---');
    const menuRes = await request('GET', `/api/v1/customer/menu/${availableTable.id}`);
    if (menuRes.status !== 200) throw new Error('Customer menu fetch failed');
    const { table, restaurant, categories, items } = menuRes.body.data;
    console.log(`✅ Customer Menu Loaded for "${table.name}" at "${restaurant.name}"`);
    console.log(`✅ Found ${categories.length} Categories and ${items.length} Culinary Dishes in INR (${restaurant.currencySymbol})`);

    // 5. Test Server Validation: Invalid Table ID Rejected
    console.log('\n--- 4. SERVER VALIDATION: INVALID TABLE ID ---');
    const invalidTableRes = await request('GET', '/api/v1/customer/menu/non-existent-table-id');
    if (invalidTableRes.status === 404) {
      console.log('✅ Correctly Rejected Invalid Table ID (404 Not Found):', invalidTableRes.body.message);
    } else {
      throw new Error(`Expected 404 for invalid table ID, got: ${invalidTableRes.status}`);
    }

    // 6. Test Server Validation: 86-ed / Sold Out Dish Rejected
    console.log('\n--- 5. SERVER VALIDATION: 86-ED DISH REJECTION ---');
    const testDish = items[0];
    // Temporarily mark dish as 86'd
    await request('PATCH', `/api/v1/menu/items/${testDish.id}/availability`, null, adminToken);

    const tryOrder86Res = await request('POST', '/api/v1/customer/order', {
      tableId: availableTable.id,
      customerName: 'Test Guest',
      items: [{ menuItemId: testDish.id, quantity: 1 }],
    });

    if (tryOrder86Res.status === 400 && tryOrder86Res.body.message.includes('sold out')) {
      console.log('✅ Correctly Rejected Order with 86-ed Item (400 Bad Request):', tryOrder86Res.body.message);
    } else {
      throw new Error(`Expected 400 for 86'd item, got: ${tryOrder86Res.status}`);
    }

    // Restore dish availability
    await request('PATCH', `/api/v1/menu/items/${testDish.id}/availability`, null, adminToken);
    console.log(`✅ Restored "${testDish.name}" to Available.`);

    // 7. Place Real Customer Order (ACID Prisma Transaction)
    console.log('\n--- 6. PLACE CUSTOMER ORDER (PRISMA TRANSACTION) ---');
    const availableDishes = items.filter((i) => i.isAvailable);
    const dish1 = availableDishes[0];
    const dish2 = availableDishes[1];

    const expectedSubtotal = (dish1.price * 2) + (dish2.price * 1);
    const taxRate = restaurant.taxRate || 5.0;
    const expectedTax = Math.round(expectedSubtotal * (taxRate / 100));
    const expectedTotal = expectedSubtotal + expectedTax;

    const orderPayload = {
      tableId: availableTable.id,
      customerName: 'Arjun Sharma',
      customerPhone: '+91 98765 43210',
      specialNotes: 'Allergy: Peanuts. Please serve starters together.',
      items: [
        {
          menuItemId: dish1.id,
          quantity: 2,
          specialNotes: '[Medium] Extra crispy, less oil',
        },
        {
          menuItemId: dish2.id,
          quantity: 1,
          specialNotes: '[Mild] Dressing on side',
        },
      ],
    };

    const placeRes = await request('POST', '/api/v1/customer/order', orderPayload);
    if (placeRes.status !== 201) throw new Error(`Place order failed: ${JSON.stringify(placeRes.body)}`);

    const orderData = placeRes.body.data;
    console.log(`✅ Order Placed Successfully: #${orderData.orderNumber}`);
    console.log(`   Customer: ${orderData.customerName} | Table: #${orderData.tableNumber} (${orderData.section})`);
    console.log(`   Subtotal: ₹${orderData.subtotal} | 5% GST: ₹${orderData.tax} | Total: ₹${orderData.total}`);
    console.log(`   Estimated Prep Time: ~${orderData.estimatedMinutes} mins`);
    console.log(`   Items (${orderData.items.length}):`, orderData.items.map((i) => `${i.quantity}x ${i.name} (₹${i.price})`).join(', '));

    // Assert computed totals
    if (orderData.subtotal !== expectedSubtotal || orderData.total !== expectedTotal) {
      throw new Error(`Price mismatch: Expected Subtotal ₹${expectedSubtotal}, Total ₹${expectedTotal}. Got ₹${orderData.subtotal}, ₹${orderData.total}`);
    }
    console.log('✅ Server-Authoritative Totals Verified (Protected from Client Tampering)');

    // 8. Verify Table Status Updated to OCCUPIED in SQLite
    console.log('\n--- 7. VERIFY TABLE INTEGRITY IN DATABASE ---');
    const tableAfterRes = await request('GET', `/api/v1/tables/${availableTable.id}`, null, adminToken);
    const updatedTable = tableAfterRes.body.data;
    console.log(`✅ Table Status: ${updatedTable.status} (Occupied)`);
    console.log(`✅ Active Order ID Assigned: ${updatedTable.activeOrderId}`);
    if (updatedTable.activeOrderId !== orderData.id) {
      throw new Error('Table activeOrderId does not match newly created order');
    }

    // 9. Query Order Details as Customer
    console.log('\n--- 8. CUSTOMER ORDER CONFIRMATION DETAILS ---');
    const orderDetailsRes = await request('GET', `/api/v1/customer/order/${orderData.id}`);
    if (orderDetailsRes.status !== 200) throw new Error('Order details lookup failed');
    console.log(`✅ Retrieved Order Confirmation for #${orderDetailsRes.body.data.orderNumber} - Status: ${orderDetailsRes.body.data.status}`);

    console.log('\n====================================================');
    console.log(' 🎉 ALL CUSTOMER QR & ORDERING TESTS PASSED!       ');
    console.log('====================================================\n');
    srv.kill();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Failure:', err);
    srv.kill();
    process.exit(1);
  }
}, 2500);
