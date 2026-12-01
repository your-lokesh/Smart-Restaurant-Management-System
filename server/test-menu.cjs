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
    console.log('====================================================');
    console.log('       AURA RESTAURANT OS - FOOD MENU TEST SUITE    ');
    console.log('====================================================\n');

    // 1. Authenticate Personas: Admin, Kitchen Chef, and Waiter
    console.log('--- 1. AUTHENTICATING PERSONAS ---');
    const adminLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'admin@restaurant.com',
      password: 'Admin@123',
    });
    if (adminLogin.status !== 200) throw new Error('Admin login failed');
    const adminToken = adminLogin.body.data.token;
    console.log('✅ Admin Authenticated:', adminLogin.body.data.user.email);

    const kitchenLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'kitchen@restaurant.com',
      password: 'Kitchen@123',
    });
    if (kitchenLogin.status !== 200) throw new Error('Kitchen login failed');
    const kitchenToken = kitchenLogin.body.data.token;
    console.log('✅ Kitchen Chef Authenticated:', kitchenLogin.body.data.user.email);

    const waiterLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'waiter@restaurant.com',
      password: 'Waiter@123',
    });
    if (waiterLogin.status !== 200) throw new Error('Waiter login failed');
    const waiterToken = waiterLogin.body.data.token;
    console.log('✅ Waiter Authenticated:', waiterLogin.body.data.user.email);

    // 2. Fetch Categories & Menu Stats
    console.log('\n--- 2. CATEGORIES & TELEMETRY ---');
    const categoriesRes = await request('GET', '/api/v1/menu/categories', null, adminToken);
    console.log(`✅ Loaded ${categoriesRes.body.data.length} Menu Categories:`, categoriesRes.body.data.map((c) => c.name).join(', '));
    const startersCategory = categoriesRes.body.data.find((c) => c.slug === 'starters') || categoriesRes.body.data[0];

    const statsRes = await request('GET', '/api/v1/menu/stats', null, adminToken);
    console.log('✅ Menu Stats Telemetry:', statsRes.body.data);

    // 3. Validation Test: Reject negative price or missing category
    console.log('\n--- 3. INPUT VALIDATION TESTS ---');
    const invalidPriceRes = await request('POST', '/api/v1/menu/items', {
      name: 'Invalid Negative Dish',
      description: 'Should fail validation',
      price: -150,
      categoryId: startersCategory.id,
      isVeg: true,
      prepTimeMinutes: 10,
    }, adminToken);

    if (invalidPriceRes.status === 400) {
      console.log('✅ Correctly Rejected Negative Price (400 Bad Request):', invalidPriceRes.body.message);
    } else {
      throw new Error(`Expected 400 for negative price, got: ${invalidPriceRes.status}`);
    }

    const invalidNameRes = await request('POST', '/api/v1/menu/items', {
      name: '',
      description: 'Should fail validation',
      price: 250,
      categoryId: startersCategory.id,
      isVeg: true,
      prepTimeMinutes: 10,
    }, adminToken);

    if (invalidNameRes.status === 400) {
      console.log('✅ Correctly Rejected Empty Dish Name (400 Bad Request):', invalidNameRes.body.message);
    } else {
      throw new Error(`Expected 400 for empty dish name, got: ${invalidNameRes.status}`);
    }

    // 4. Create Dish in INR
    console.log('\n--- 4. CREATE DISH (INR PRICING & FSSAI VEG) ---');
    const createDishRes = await request('POST', '/api/v1/menu/items', {
      name: 'Malai Truffle Broccoli',
      description: 'Charred florets infused with cardamom cream and white truffle drizzle.',
      price: 495,
      categoryId: startersCategory.id,
      isVeg: true,
      isVegan: false,
      isGlutenFree: true,
      isSpicy: false,
      prepTimeMinutes: 14,
      allergens: 'Dairy',
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    }, adminToken);

    if (createDishRes.status !== 201) throw new Error(`Create dish failed: ${JSON.stringify(createDishRes.body)}`);
    const createdItem = createDishRes.body.data;
    console.log(`✅ Dish Created: "${createdItem.name}" | ID: ${createdItem.id} | Price: ₹${createdItem.price} | Veg: ${createdItem.isVeg} | Prep: ${createdItem.prepTimeMinutes} mins`);

    // 5. Update Dish Details (Price & Prep time)
    console.log('\n--- 5. UPDATE DISH DETAILS ---');
    const updateDishRes = await request('PUT', `/api/v1/menu/items/${createdItem.id}`, {
      price: 525,
      prepTimeMinutes: 16,
      description: 'Charred broccoli florets infused with royal cardamom cream and shaved black truffle.',
    }, adminToken);

    if (updateDishRes.status !== 200) throw new Error(`Update dish failed: ${JSON.stringify(updateDishRes.body)}`);
    console.log(`✅ Dish Updated: "${updateDishRes.body.data.name}" | New Price: ₹${updateDishRes.body.data.price} | New Prep: ${updateDishRes.body.data.prepTimeMinutes} mins`);

    // 6. Kitchen Staff Toggles Availability (86'd / In-stock)
    console.log('\n--- 6. KITCHEN 86-STOCKOUT AVAILABILITY TOGGLE ---');
    const toggleToOutRes = await request('PATCH', `/api/v1/menu/items/${createdItem.id}/availability`, null, kitchenToken);
    if (toggleToOutRes.status !== 200) throw new Error('Kitchen toggle failed');
    console.log(`✅ Kitchen Chef Marked Dish: isAvailable = ${toggleToOutRes.body.isAvailable} (86'd / Out of Stock)`);

    const toggleBackInRes = await request('PATCH', `/api/v1/menu/items/${createdItem.id}/availability`, null, kitchenToken);
    if (toggleBackInRes.status !== 200) throw new Error('Kitchen toggle back failed');
    console.log(`✅ Kitchen Chef Restored Dish: isAvailable = ${toggleBackInRes.body.isAvailable} (In Stock)`);

    // 7. Role-Based Access Control (RBAC): Waiter cannot delete dish
    console.log('\n--- 7. RBAC ACCESS CONTROL TESTS ---');
    const waiterDeleteRes = await request('DELETE', `/api/v1/menu/items/${createdItem.id}`, null, waiterToken);
    if (waiterDeleteRes.status === 403) {
      console.log('✅ Correctly Denied Waiter from Deleting Dish (403 Forbidden):', waiterDeleteRes.body.message);
    } else {
      throw new Error(`Expected 403 Forbidden for waiter delete, got: ${waiterDeleteRes.status}`);
    }

    // 8. Delete Dish as Admin
    console.log('\n--- 8. DELETE DISH AS ADMIN ---');
    const adminDeleteRes = await request('DELETE', `/api/v1/menu/items/${createdItem.id}`, null, adminToken);
    if (adminDeleteRes.status !== 200) throw new Error('Admin delete failed');
    console.log('✅ Admin Successfully Removed Dish:', adminDeleteRes.body.message);

    // 9. Query & Verify Dish is Gone
    const checkDeletedRes = await request('GET', `/api/v1/menu/items/${createdItem.id}`, null, adminToken);
    if (checkDeletedRes.status === 404) {
      console.log('✅ Verified Dish No Longer Exists (404 Not Found)');
    } else {
      throw new Error(`Expected 404 Not Found, got: ${checkDeletedRes.status}`);
    }

    console.log('\n====================================================');
    console.log(' 🎉 ALL MENU MANAGEMENT AUTOMATED TESTS PASSED!     ');
    console.log('====================================================\n');
    srv.kill();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Failure:', err);
    srv.kill();
    process.exit(1);
  }
}, 2500);
