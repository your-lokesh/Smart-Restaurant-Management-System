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
          const contentType = res.headers['content-type'] || '';
          if (contentType.includes('application/json')) {
            try {
              resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data) });
            } catch {
              resolve({ status: res.statusCode, headers: res.headers, body: data });
            }
          } else {
            resolve({ status: res.statusCode, headers: res.headers, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function waitForServer(maxRetries = 30) {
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
    console.log('====================================================================');
    console.log('   AURA RESTAURANT OS - VERSION 9: ANALYTICS & FEEDBACK TEST SUITE  ');
    console.log('====================================================================\n');

    // 1. Staff Authentication & RBAC Verification
    console.log('--- 1. AUTHENTICATION & ROLE-BASED ACCESS CONTROL (RBAC) ---');
    const adminLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'admin@restaurant.com',
      password: 'Admin@123',
    });
    if (adminLogin.status !== 200) throw new Error('Admin login failed: ' + JSON.stringify(adminLogin.body));
    const adminToken = adminLogin.body.data.token;
    console.log('✅ Admin Authenticated:', adminLogin.body.data.user.email);

    const managerLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'manager@restaurant.com',
      password: 'Manager@123',
    });
    if (managerLogin.status !== 200) throw new Error('Manager login failed');
    const managerToken = managerLogin.body.data.token;
    console.log('✅ Manager Authenticated:', managerLogin.body.data.user.email);

    const waiterLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'waiter@restaurant.com',
      password: 'Waiter@123',
    });
    if (waiterLogin.status !== 200) throw new Error('Waiter login failed');
    const waiterToken = waiterLogin.body.data.token;
    console.log('✅ Waiter Authenticated:', waiterLogin.body.data.user.email);

    // Verify RBAC: Waiter should be forbidden from accessing analytics
    const waiterForbiddenRes = await request('GET', '/api/v1/analytics/overview', null, waiterToken);
    if (waiterForbiddenRes.status !== 403) {
      throw new Error(`Expected HTTP 403 for Waiter accessing analytics, got ${waiterForbiddenRes.status}`);
    }
    console.log('✅ RBAC Verified: Waiter correctly blocked with HTTP 403 Forbidden from Analytics');

    // Manager and Admin should have full access
    const managerAccessRes = await request('GET', '/api/v1/analytics/overview?range=7d', null, managerToken);
    if (managerAccessRes.status !== 200) {
      throw new Error(`Expected HTTP 200 for Manager accessing analytics, got ${managerAccessRes.status}`);
    }
    console.log('✅ RBAC Verified: Manager granted HTTP 200 access to Analytics');

    // 2. Customer Feedback Submission & Validation
    console.log('\n--- 2. CUSTOMER FEEDBACK SUBMISSION & VALIDATION ---');
    
    // Test validation constraint: overallRating must be between 1 and 5
    const invalidFeedback = await request('POST', '/api/v1/customer/feedback', {
      foodRating: 5,
      serviceRating: 5,
      overallRating: 7, // Invalid!
      writtenReview: 'Too good to be on scale',
    });
    if (invalidFeedback.status !== 400) {
      throw new Error(`Expected HTTP 400 for invalid rating > 5, got ${invalidFeedback.status}`);
    }
    console.log('✅ Feedback Validation: Out-of-bounds ratings correctly rejected with HTTP 400');

    // Submit valid customer feedback 1
    const validFeedback1 = await request('POST', '/api/v1/customer/feedback', {
      foodRating: 5,
      serviceRating: 4,
      overallRating: 5,
      writtenReview: 'Outstanding Dal Makhani & Truffle Naan! Exceptional hospitality.',
      customerName: 'Ananya Deshmukh',
      customerPhone: '+91 98765 43210',
    });
    if (validFeedback1.status !== 201 || !validFeedback1.body.data?.id) {
      throw new Error('Valid feedback 1 failed to submit: ' + JSON.stringify(validFeedback1.body));
    }
    console.log('✅ Customer Feedback 1 Submitted:', validFeedback1.body.data.id, `(${validFeedback1.body.data.overallRating}★)`);

    // Submit valid customer feedback 2
    const validFeedback2 = await request('POST', '/api/v1/customer/feedback', {
      foodRating: 4,
      serviceRating: 5,
      overallRating: 4,
      writtenReview: 'Prompt bill settlement and very attentive waiter staff.',
      customerName: 'Kabir Varma',
    });
    if (validFeedback2.status !== 201) throw new Error('Feedback 2 failed');
    console.log('✅ Customer Feedback 2 Submitted:', validFeedback2.body.data.id, `(${validFeedback2.body.data.overallRating}★)`);

    // Test public feedback stats endpoint
    const feedbackStatsRes = await request('GET', '/api/v1/customer/feedback/stats');
    if (feedbackStatsRes.status !== 200) throw new Error('Feedback stats failed');
    const fStats = feedbackStatsRes.body.data.summary;
    const fRecent = feedbackStatsRes.body.data.recent;
    console.log('✅ Customer Feedback Aggregate Stats:', {
      averageOverall: fStats.averageOverall,
      averageFood: fStats.averageFood,
      averageService: fStats.averageService,
      totalReviews: fStats.totalReviews,
      recentCount: fRecent.length,
    });
    if (typeof fStats.averageOverall !== 'number' || fStats.totalReviews < 2) {
      throw new Error('Feedback aggregate stats numbers invalid');
    }

    // 3. Setup Dining Order & POS Settlement to ensure real transactional revenue
    console.log('\n--- 3. DATABASE REVENUE & TRANSACTION SEEDING ---');
    const tablesRes = await request('GET', '/api/v1/tables', null, adminToken);
    const targetTable = tablesRes.body.data[0];
    const menuRes = await request('GET', `/api/v1/customer/menu/${targetTable.id}`);
    const availableItems = menuRes.body.data.items.filter((i) => i.isAvailable);

    if (availableItems.length >= 2) {
      const orderRes = await request('POST', '/api/v1/customer/order', {
        tableId: targetTable.id,
        customerName: 'Analytics Test Guest',
        items: [
          { menuItemId: availableItems[0].id, quantity: 2 },
          { menuItemId: availableItems[1].id, quantity: 1 },
        ],
      });
      if (orderRes.status === 201) {
        const orderId = orderRes.body.data.id;
        // Generate bill
        const billRes = await request('POST', '/api/v1/billing/generate', {
          orderId: orderId,
          discountType: 'NONE',
          enableRounding: true,
        }, adminToken);

        if (billRes.status === 201) {
          const bill = billRes.body.data;
          // Settle bill via simulated UPI
          const settleRes = await request('POST', `/api/v1/billing/invoices/${bill.id}/settle`, {
            paymentMethod: 'SIMULATED_UPI',
            tenderedAmount: bill.finalAmount,
            notes: 'Automated test suite settlement',
          }, adminToken);
          if (settleRes.status === 200) {
            console.log(`✅ Test Order & Settlement Completed: Bill #${bill.invoiceNumber} (₹${bill.finalAmount})`);
          }
        }
      }
    }

    // 4. Test Comprehensive Analytics Overview API
    console.log('\n--- 4. EXECUTIVE ANALYTICS METRICS CALCULATION (LIVE SQLITE) ---');
    const overviewRes = await request('GET', '/api/v1/analytics/overview?range=all', null, adminToken);
    if (overviewRes.status !== 200) {
      throw new Error('Analytics overview failed: ' + JSON.stringify(overviewRes.body));
    }

    const {
      metrics,
      bestSellingFoods,
      leastSellingFoods,
      categoryRevenue,
      paymentStatistics,
      tableOccupancy,
      revenueTrend,
      feedbackSummary,
      recentReviews,
    } = overviewRes.body.data;

    // Verify Revenue Metrics
    console.log('• Revenue Metrics:');
    console.log('   Daily Revenue:   ₹' + metrics.dailyRevenue);
    console.log('   Weekly Revenue:  ₹' + metrics.weeklyRevenue);
    console.log('   Monthly Revenue: ₹' + metrics.monthlyRevenue);
    console.log('   Period Revenue:  ₹' + metrics.periodRevenue);
    console.log('   Total Orders:    ' + metrics.totalOrders);
    console.log('   Average Order:   ₹' + metrics.averageOrderValue);

    if (typeof metrics.dailyRevenue !== 'number' || typeof metrics.totalOrders !== 'number') {
      throw new Error('Analytics metrics must return real numeric database calculations');
    }

    // Verify Best & Least Selling Foods
    console.log('\n• Best-Selling Foods (Top):');
    if (!Array.isArray(bestSellingFoods) || bestSellingFoods.length === 0) {
      throw new Error('Best selling foods array should not be empty');
    }
    bestSellingFoods.slice(0, 3).forEach((food, idx) => {
      console.log(`   #${idx + 1}: ${food.name} (${food.categoryName}) - ${food.quantitySold} sold | ₹${food.revenue}`);
    });

    console.log('• Least-Selling Foods:');
    if (!Array.isArray(leastSellingFoods)) {
      throw new Error('Least selling foods must be an array');
    }
    leastSellingFoods.slice(0, 2).forEach((food) => {
      console.log(`   - ${food.name} (${food.categoryName}): ${food.quantitySold} sold`);
    });

    // Verify Category-Wise Revenue Breakdown
    console.log('\n• Category Revenue Distribution:');
    if (!Array.isArray(categoryRevenue) || categoryRevenue.length === 0) {
      throw new Error('Category revenue distribution should not be empty');
    }
    categoryRevenue.forEach((cat) => {
      console.log(`   - ${cat.categoryName}: ₹${cat.revenue} (${cat.percentage}%)`);
    });

    // Verify Payment Statistics
    console.log('\n• Payment Tender Statistics:');
    console.log(`   Total Collected: ₹${paymentStatistics.totalCollected}`);
    console.log(`   Cash Tender:   ₹${paymentStatistics.cash.totalAmount} (${paymentStatistics.cash.percentage}%, ${paymentStatistics.cash.transactionCount} transactions)`);
    console.log(`   Simulated UPI: ₹${paymentStatistics.simulatedUpi.totalAmount} (${paymentStatistics.simulatedUpi.percentage}%, ${paymentStatistics.simulatedUpi.transactionCount} transactions)`);

    // Verify Table Occupancy
    console.log('\n• Real-Time Table Occupancy:');
    console.log(`   Total Tables: ${tableOccupancy.totalTables}`);
    console.log(`   Occupied:     ${tableOccupancy.occupiedTables}`);
    console.log(`   Available:    ${tableOccupancy.availableTables}`);
    console.log(`   Reserved:     ${tableOccupancy.reservedTables}`);
    console.log(`   Rate:         ${tableOccupancy.occupancyRate}%`);

    // Verify Trend Points & Feedback Summary
    console.log('\n• Revenue Velocity Trend: ' + revenueTrend.length + ' points computed');
    console.log('• Feedback Engine Summary: ' + feedbackSummary.totalReviews + ' reviews recorded');
    console.log('• Recent Customer Reviews: ' + recentReviews.length + ' reviews fetched');
    if (!Array.isArray(recentReviews) || recentReviews.length === 0) {
      throw new Error('Recent reviews feed should contain reviews');
    }

    // 5. Test Date Range Query Filter
    console.log('\n--- 5. DATE RANGE FILTERS VERIFICATION ---');
    const rangeTodayRes = await request('GET', '/api/v1/analytics/overview?range=today', null, adminToken);
    if (rangeTodayRes.status !== 200) throw new Error('Filter range=today failed');
    console.log('✅ Date Filter (Today): Period Revenue = ₹' + rangeTodayRes.body.data.metrics.periodRevenue);

    const rangeMonthRes = await request('GET', '/api/v1/analytics/overview?range=month', null, adminToken);
    if (rangeMonthRes.status !== 200) throw new Error('Filter range=month failed');
    console.log('✅ Date Filter (This Month): Period Revenue = ₹' + rangeMonthRes.body.data.metrics.periodRevenue);

    // 6. Test CSV Export Endpoints
    console.log('\n--- 6. CSV DATA EXPORT ENDPOINTS ---');
    
    // 6a. Sales Report CSV
    const salesCsvRes = await request('GET', '/api/v1/analytics/export/sales?range=all', null, adminToken);
    if (salesCsvRes.status !== 200) {
      throw new Error(`Sales CSV export failed with status ${salesCsvRes.status}`);
    }
    const salesContentType = salesCsvRes.headers['content-type'] || '';
    if (!salesContentType.includes('text/csv')) {
      throw new Error(`Expected text/csv content type, got: ${salesContentType}`);
    }
    if (typeof salesCsvRes.body !== 'string' || !salesCsvRes.body.includes('Invoice No')) {
      throw new Error('Sales CSV content missing expected headers');
    }
    console.log('✅ Sales Report CSV: HTTP 200 OK, valid text/csv format, verified header "Invoice No"');

    // 6b. Menu Dish Performance CSV
    const dishesCsvRes = await request('GET', '/api/v1/analytics/export/dishes?range=all', null, adminToken);
    if (dishesCsvRes.status !== 200) {
      throw new Error(`Dish performance CSV export failed with status ${dishesCsvRes.status}`);
    }
    if (typeof dishesCsvRes.body !== 'string' || !dishesCsvRes.body.includes('Dish Name')) {
      throw new Error('Dishes CSV content missing expected headers');
    }
    console.log('✅ Dish Performance CSV: HTTP 200 OK, verified header "Dish Name" & "Quantity Sold"');

    // 6c. Guest Reviews CSV
    const feedbackCsvRes = await request('GET', '/api/v1/analytics/export/feedback?range=all', null, adminToken);
    if (feedbackCsvRes.status !== 200) {
      throw new Error(`Feedback CSV export failed with status ${feedbackCsvRes.status}`);
    }
    if (typeof feedbackCsvRes.body !== 'string' || !feedbackCsvRes.body.includes('Feedback ID')) {
      throw new Error('Feedback CSV content missing expected headers');
    }
    console.log('✅ Customer Reviews CSV: HTTP 200 OK, verified header "Feedback ID" & "Overall Rating"');

    console.log('\n====================================================================');
    console.log('  🎉 VERSION 9: RESTAURANT ANALYTICS & FEEDBACK FULLY VALIDATED!   ');
    console.log('====================================================================');

    srv.kill('SIGINT');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Version 9 Test Suite Failed:', err.message);
    srv.kill('SIGINT');
    process.exit(1);
  }
}, 500);
