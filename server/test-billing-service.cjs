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
    console.log('================================================================');
    console.log('   AURA RESTAURANT OS - BILLING & PAYMENT MANAGEMENT TEST SUITE ');
    console.log('================================================================\n');

    // 1. Authenticate Staff: Cashier, Admin, Waiter
    console.log('--- 1. STAFF AUTHENTICATION ---');
    const cashierLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'cashier@restaurant.com',
      password: 'Cashier@123',
    });
    if (cashierLogin.status !== 200) throw new Error('Cashier login failed: ' + JSON.stringify(cashierLogin.body));
    const cashierToken = cashierLogin.body.data.token;
    console.log('✅ Cashier Authenticated:', cashierLogin.body.data.user.email, `(${cashierLogin.body.data.user.role})`);

    const adminLogin = await request('POST', '/api/auth/login', {
      emailOrUsername: 'admin@restaurant.com',
      password: 'Admin@123',
    });
    const adminToken = adminLogin.body.data.token;

    // 2. Retrieve Active Dining Table & Place Order
    console.log('\n--- 2. SETUP ORDER TO BE BILLED ---');
    const tablesRes = await request('GET', '/api/v1/tables', null, adminToken);
    const targetTable = tablesRes.body.data.find((t) => t.tableNumber === 2) || tablesRes.body.data[1];
    console.log(`✅ Target Table: #${targetTable.tableNumber} (${targetTable.section})`);

    const menuRes = await request('GET', `/api/v1/customer/menu/${targetTable.id}`);
    const availableItems = menuRes.body.data.items.filter((i) => i.isAvailable);
    if (availableItems.length < 2) throw new Error('Need at least 2 available menu items');

    const item1 = availableItems[0];
    const item2 = availableItems[1];

    const placeRes = await request('POST', '/api/v1/customer/order', {
      tableId: targetTable.id,
      customerName: 'Devendra Singhania',
      specialNotes: 'Table for 2 - Anniversary dinner',
      items: [
        {
          menuItemId: item1.id,
          quantity: 2,
          specialNotes: 'Less oil',
        },
        {
          menuItemId: item2.id,
          quantity: 1,
          specialNotes: 'Crisp hot',
        },
      ],
    });
    if (placeRes.status !== 201) throw new Error('Place order failed: ' + JSON.stringify(placeRes.body));
    const createdOrder = placeRes.body.data;
    const expectedSubtotal = Math.round((item1.price * 2 + item2.price * 1) * 100) / 100;
    console.log(`✅ Order Created: #${createdOrder.orderNumber} (Expected Subtotal: ₹${expectedSubtotal})`);

    // 3. Generate Tax Invoice with 10% Discount & 5% Service Charge
    console.log('\n--- 3. GENERATE TAX INVOICE WITH GST & DISCOUNT ---');
    const genRes = await request(
      'POST',
      '/api/v1/billing/generate',
      {
        orderId: createdOrder.id,
        discountType: 'PERCENTAGE',
        discountValue: 10,
        discountReason: 'ANNIVERSARY_DISCOUNT_10',
        enableServiceCharge: true,
        serviceChargeRate: 5.0,
        enableRounding: true,
      },
      cashierToken
    );

    if (genRes.status !== 201) throw new Error('Generate bill failed: ' + JSON.stringify(genRes.body));
    const bill = genRes.body.data;
    console.log(`✅ Invoice Generated: ${bill.invoiceNumber}`);
    console.log(`   Food Subtotal:     ₹${bill.foodSubtotal.toFixed(2)}`);
    console.log(`   Discount (10%):   -₹${bill.discountAmount.toFixed(2)} (Reason: ${bill.discountReason})`);
    console.log(`   Taxable Amount:    ₹${bill.taxableAmount.toFixed(2)}`);
    console.log(`   CGST (2.5%):       ₹${bill.cgstAmount.toFixed(2)}`);
    console.log(`   SGST (2.5%):       ₹${bill.sgstAmount.toFixed(2)}`);
    console.log(`   Total GST (5%):    ₹${bill.totalGst.toFixed(2)}`);
    console.log(`   Service Charge:    ₹${bill.serviceChargeAmount.toFixed(2)} (${bill.serviceChargeRate}%)`);
    console.log(`   Rounding:          ₹${bill.roundingAdjustment.toFixed(2)}`);
    console.log(`   Final Net Payable: ₹${bill.finalAmount.toFixed(2)}`);
    console.log(`   Balance Due:       ₹${bill.balanceAmount.toFixed(2)}`);

    // Assert calculations
    if (bill.foodSubtotal !== expectedSubtotal) {
      throw new Error(`Subtotal mismatch! Expected ₹${expectedSubtotal}, got ₹${bill.foodSubtotal}`);
    }
    const expectedDiscount = Math.round(((expectedSubtotal * 10) / 100) * 100) / 100;
    if (bill.discountAmount !== expectedDiscount) {
      throw new Error(`Discount mismatch! Expected ₹${expectedDiscount}, got ₹${bill.discountAmount}`);
    }
    if (bill.balanceAmount !== bill.finalAmount || bill.status !== 'PENDING') {
      throw new Error(`Initial status or balance mismatch. Status: ${bill.status}, Balance: ${bill.balanceAmount}`);
    }
    console.log('✅ Authoritative Backend Calculation Validated!');

    // 4. Guard Test: Prevent Duplicate Billing
    console.log('\n--- 4. GUARD TEST: PREVENT DUPLICATE BILLING ---');
    const dupBillRes = await request(
      'POST',
      '/api/v1/billing/generate',
      {
        orderId: createdOrder.id,
      },
      cashierToken
    );
    if (dupBillRes.status !== 400 || !dupBillRes.body.message.includes('Duplicate Billing Blocked')) {
      throw new Error(`Expected HTTP 400 Duplicate Billing Blocked, got: ${dupBillRes.status} ${JSON.stringify(dupBillRes.body)}`);
    }
    console.log(`✅ [GUARD CONFIRMED] HTTP 400 Bad Request: "${dupBillRes.body.message}"`);

    // 5. Simulated UPI QR Generation & Verification
    console.log('\n--- 5. SIMULATED UPI QR CODE GENERATION ---');
    const qrRes = await request('GET', `/api/v1/billing/invoices/${bill.id}/upi-qr`, null, cashierToken);
    if (qrRes.status !== 200) throw new Error('Fetch UPI QR failed: ' + JSON.stringify(qrRes.body));
    const upiData = qrRes.body.data;
    if (!upiData.qrCodeDataUrl || !upiData.qrCodeDataUrl.startsWith('data:image/png;base64')) {
      throw new Error('Valid QR Code Data URL not returned');
    }
    if (!upiData.isSimulated || !upiData.simulatedDisclaimer.includes('SIMULATED UPI TRANSACTION')) {
      throw new Error('Simulated UPI disclaimer requirement violated!');
    }
    console.log(`✅ Simulated UPI QR Verified: Payee=${upiData.payeeVpa}, Amount=₹${upiData.amount}`);
    console.log(`✅ Explicit Sandbox Notice Confirmed: "${upiData.simulatedDisclaimer.slice(0, 70)}..."`);

    // 6. Split Bill Workflow (2 Diners)
    console.log('\n--- 6. SPLIT BILL WORKFLOW (2 EQUAL SHARES) ---');
    const splitRes = await request(
      'POST',
      `/api/v1/billing/invoices/${bill.id}/split`,
      { splitCount: 2 },
      cashierToken
    );
    if (splitRes.status !== 200) throw new Error('Split bill failed: ' + JSON.stringify(splitRes.body));
    const splitBill = splitRes.body.data;
    if (!splitBill.isSplit || splitBill.splitCount !== 2 || splitBill.splits.length !== 2) {
      throw new Error('Split bill data structure invalid');
    }
    const share1 = splitBill.splits[0];
    const share2 = splitBill.splits[1];
    const splitTotal = Math.round((share1.shareAmount + share2.shareAmount) * 100) / 100;
    if (splitTotal !== splitBill.balanceAmount) {
      throw new Error(`Splits sum (₹${splitTotal}) does not match bill balance (₹${splitBill.balanceAmount})`);
    }
    console.log(`✅ Bill Split Confirmed: Diner 1 = ₹${share1.shareAmount}, Diner 2 = ₹${share2.shareAmount} (Sum = ₹${splitTotal})`);

    // 7. Settle Split #1 via Cash (Tendered amount with Change return)
    console.log('\n--- 7. SETTLE SPLIT #1 VIA CASH WITH CHANGE RETURN ---');
    const cashTendered = Math.ceil(share1.shareAmount / 100) * 100 + 200; // e.g. round up + ₹200
    const expectedChange = Math.round((cashTendered - share1.shareAmount) * 100) / 100;

    const cashPayRes = await request(
      'POST',
      '/api/v1/billing/pay',
      {
        billId: bill.id,
        paymentMethod: 'CASH',
        amount: share1.shareAmount,
        tenderedAmount: cashTendered,
        splitNumber: 1,
        notes: 'Diner 1 cash payment at counter',
      },
      cashierToken
    );

    if (cashPayRes.status !== 200) throw new Error('Cash payment failed: ' + JSON.stringify(cashPayRes.body));
    const cashPaymentData = cashPayRes.body.data;
    console.log(`✅ Cash Payment Recorded: Ref=${cashPaymentData.payment.transactionRef}`);
    console.log(`   Amount Paid:    ₹${cashPaymentData.payment.amount}`);
    console.log(`   Cash Tendered:  ₹${cashPaymentData.payment.tenderedAmount}`);
    console.log(`   Change Returned: ₹${cashPaymentData.changeReturned}`);
    console.log(`   Bill Status:    ${cashPaymentData.bill.status} (Balance Remaining: ₹${cashPaymentData.bill.balanceAmount})`);

    if (cashPaymentData.changeReturned !== expectedChange) {
      throw new Error(`Change calculation mismatch! Expected ₹${expectedChange}, got ₹${cashPaymentData.changeReturned}`);
    }
    if (cashPaymentData.bill.status !== 'PARTIALLY_PAID') {
      throw new Error(`Expected PARTIALLY_PAID status, got ${cashPaymentData.bill.status}`);
    }

    // 8. Settle Split #2 via Simulated UPI (Settlement completion)
    console.log('\n--- 8. SETTLE SPLIT #2 VIA SIMULATED UPI (FULL SETTLEMENT) ---');
    const upiPayRes = await request(
      'POST',
      '/api/v1/billing/pay',
      {
        billId: bill.id,
        paymentMethod: 'SIMULATED_UPI',
        amount: share2.shareAmount,
        splitNumber: 2,
        notes: 'Diner 2 simulated UPI scan test',
      },
      cashierToken
    );

    if (upiPayRes.status !== 200) throw new Error('Simulated UPI payment failed: ' + JSON.stringify(upiPayRes.body));
    const upiPaymentData = upiPayRes.body.data;
    console.log(`✅ Simulated UPI Payment Recorded: Ref=${upiPaymentData.payment.transactionRef}`);
    console.log(`   Amount Paid:    ₹${upiPaymentData.payment.amount}`);
    console.log(`   Is Simulated:   ${upiPaymentData.payment.isSimulated}`);
    console.log(`   Sandbox Note:   "${upiPaymentData.payment.simulatedNote}"`);
    console.log(`   Bill Status:    ${upiPaymentData.bill.status} (Balance: ₹${upiPaymentData.bill.balanceAmount})`);

    if (upiPaymentData.bill.status !== 'PAID' || upiPaymentData.bill.balanceAmount > 0.01) {
      throw new Error(`Expected bill to be PAID with 0 balance, got ${upiPaymentData.bill.status} with balance ${upiPaymentData.bill.balanceAmount}`);
    }

    // Check that Order status is now COMPLETED
    const orderCheck = await request('GET', `/api/v1/customer/order/${createdOrder.id}`);
    if (orderCheck.body.data.status !== 'COMPLETED') {
      throw new Error(`Expected Order status COMPLETED, got: ${orderCheck.body.data.status}`);
    }
    console.log(`✅ Order #${createdOrder.orderNumber} successfully marked COMPLETED in database!`);

    // Check that Table status transitioned to CLEANING
    const tableCheck = await request('GET', `/api/v1/tables/${targetTable.id}`, null, adminToken);
    if (tableCheck.body.data.status !== 'CLEANING') {
      throw new Error(`Expected Table status CLEANING, got: ${tableCheck.body.data.status}`);
    }
    console.log(`✅ Table #${targetTable.tableNumber} status successfully updated to CLEANING!`);

    // 9. Guard Test: Prevent Duplicate Payment on Settled Bill
    console.log('\n--- 9. GUARD TEST: PREVENT DUPLICATE PAYMENT ON SETTLED BILL ---');
    const dupPayRes = await request(
      'POST',
      '/api/v1/billing/pay',
      {
        billId: bill.id,
        paymentMethod: 'CASH',
        amount: 50,
      },
      cashierToken
    );

    if (dupPayRes.status !== 400 || !dupPayRes.body.message.includes('Duplicate Payment Blocked')) {
      throw new Error(`Expected HTTP 400 Duplicate Payment Blocked, got: ${dupPayRes.status} ${JSON.stringify(dupPayRes.body)}`);
    }
    console.log(`✅ [GUARD CONFIRMED] HTTP 400 Bad Request: "${dupPayRes.body.message}"`);

    // 10. Billing History and Telemetry Verification
    console.log('\n--- 10. BILLING HISTORY & SHIFT TELEMETRY ---');
    const historyRes = await request('GET', '/api/v1/billing/history', null, cashierToken);
    if (historyRes.status !== 200) throw new Error('Fetch history failed: ' + JSON.stringify(historyRes.body));
    const foundInvoice = historyRes.body.data.bills.find((b) => b.id === bill.id);
    if (!foundInvoice) throw new Error('Settled invoice not found in billing history');
    if (foundInvoice.payments.length !== 2) {
      throw new Error(`Expected 2 payments recorded, found ${foundInvoice.payments.length}`);
    }
    console.log(`✅ Billing History Verified: Found invoice ${foundInvoice.invoiceNumber} with 2 payments (Cash + UPI)`);

    const statsRes = await request('GET', '/api/v1/billing/stats', null, cashierToken);
    if (statsRes.status !== 200) throw new Error('Fetch stats failed');
    console.log('✅ Shift Billing Metrics:', statsRes.body.data);

    if (statsRes.body.data.todayRevenue < bill.finalAmount) {
      throw new Error(`Today's revenue (${statsRes.body.data.todayRevenue}) is less than settled bill (${bill.finalAmount})`);
    }

    console.log('\n================================================================');
    console.log('🎉 ALL VERSION 8 BILLING & PAYMENT TESTS PASSED SUCCESSFULLY! 🎉');
    console.log('================================================================\n');

    srv.kill('SIGTERM');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILED:', err.message);
    srv.kill('SIGKILL');
    process.exit(1);
  }
}, 1000);
