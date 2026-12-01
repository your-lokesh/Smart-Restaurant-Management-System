"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = void 0;
const qrcode_1 = __importDefault(require("qrcode"));
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
const socket_server_js_1 = require("../socket/socket.server.js");
class BillingService {
    /**
     * Helper: format Prisma Bill entity into client-safe BillDTO
     */
    static formatBillDTO(bill, settings) {
        const items = (bill.order?.items || []).map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            specialNotes: item.specialNotes || null,
            total: Math.round(item.price * item.quantity * 100) / 100,
        }));
        const payments = (bill.payments || []).map((p) => ({
            id: p.id,
            paymentNumber: p.paymentNumber,
            billId: p.billId,
            paymentMethod: p.paymentMethod,
            amount: p.amount,
            status: p.status,
            transactionRef: p.transactionRef,
            tenderedAmount: p.tenderedAmount,
            changeReturned: p.changeReturned,
            upiVpa: p.upiVpa,
            upiSimulatedRef: p.upiSimulatedRef,
            isSimulated: p.isSimulated,
            simulatedNote: p.simulatedNote,
            splitNumber: p.splitNumber,
            receivedById: p.receivedById,
            receivedByName: p.receivedBy ? `${p.receivedBy.firstName} ${p.receivedBy.lastName}` : null,
            notes: p.notes,
            createdAt: p.createdAt.toISOString(),
        }));
        const splits = (bill.splits || []).map((s) => ({
            id: s.id,
            billId: s.billId,
            splitNumber: s.splitNumber,
            shareAmount: s.shareAmount,
            status: s.status,
            paidAt: s.paidAt ? s.paidAt.toISOString() : null,
            paymentId: s.paymentId,
        }));
        return {
            id: bill.id,
            invoiceNumber: bill.invoiceNumber,
            orderId: bill.orderId,
            orderNumber: bill.order?.orderNumber || 'UNKNOWN',
            tableId: bill.tableId,
            tableNumber: bill.table?.tableNumber || 0,
            section: bill.table?.section || 'MAIN_DINING',
            customerName: bill.order?.customerName || null,
            customerPhone: bill.order?.customerPhone || null,
            items,
            foodSubtotal: bill.foodSubtotal,
            discountType: bill.discountType,
            discountRate: bill.discountRate,
            discountAmount: bill.discountAmount,
            discountReason: bill.discountReason,
            taxableAmount: bill.taxableAmount,
            gstRate: bill.gstRate,
            cgstAmount: bill.cgstAmount,
            sgstAmount: bill.sgstAmount,
            totalGst: bill.totalGst,
            serviceChargeRate: bill.serviceChargeRate,
            serviceChargeAmount: bill.serviceChargeAmount,
            roundingAdjustment: bill.roundingAdjustment,
            finalAmount: bill.finalAmount,
            paidAmount: bill.paidAmount,
            balanceAmount: bill.balanceAmount,
            status: bill.status,
            isSplit: bill.isSplit,
            splitCount: bill.splitCount,
            splits,
            payments,
            restaurantName: settings?.restaurantName || 'Aura Grand Bistro',
            restaurantAddress: settings?.address || '450 Culinary Boulevard, Suite 100',
            restaurantPhone: settings?.phone || '+91 98765 43210',
            restaurantEmail: settings?.email || 'billing@aurabistro.com',
            gstNumber: settings?.gstNumber || '27AADCB2230M1Z2',
            fssaiLicense: settings?.fssaiLicense || '11521018000456',
            receiptFooter: settings?.receiptFooter || 'Thank you for dining with Aura. Please visit us again!',
            createdById: bill.createdById,
            paidAt: bill.paidAt ? bill.paidAt.toISOString() : null,
            createdAt: bill.createdAt.toISOString(),
            updatedAt: bill.updatedAt.toISOString(),
        };
    }
    /**
     * 1. Generate Bill from Order
     * Validates backend calculations, enforces single-bill integrity, computes taxes, discounts, service charges
     */
    static async generateBill(input, createdById) {
        const { orderId } = input;
        // Load order with items and table
        const order = await prisma_js_1.default.order.findUnique({
            where: { id: orderId },
            include: {
                items: true,
                table: true,
                bill: {
                    include: {
                        table: true,
                        order: { include: { items: true } },
                        payments: { include: { receivedBy: true } },
                        splits: true,
                    },
                },
            },
        });
        if (!order) {
            throw new Error(`Order not found with ID: ${orderId}`);
        }
        // Guard: Prevent duplicate billing
        if (order.bill) {
            throw new Error(`Duplicate Billing Blocked: Bill #${order.bill.invoiceNumber} has already been generated for Order #${order.orderNumber}.`);
        }
        if (order.status === 'CANCELLED') {
            throw new Error(`Cannot generate bill for a CANCELLED order (#${order.orderNumber}).`);
        }
        if (!order.items || order.items.length === 0) {
            throw new Error(`Order #${order.orderNumber} contains zero billable items.`);
        }
        // Load Restaurant Settings for tax & charge defaults
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        // 1. Authoritative Backend Subtotal Calculation
        const foodSubtotal = Math.round(order.items.reduce((acc, item) => acc + item.price * item.quantity, 0) * 100) / 100;
        // 2. Configurable Discount Calculation
        const discountType = input.discountType || 'NONE';
        let discountRate = 0;
        let discountAmount = 0;
        if (discountType === 'PERCENTAGE') {
            discountRate = Math.min(100, Math.max(0, input.discountValue || 0));
            discountAmount = Math.round(((foodSubtotal * discountRate) / 100) * 100) / 100;
        }
        else if (discountType === 'FLAT') {
            discountAmount = Math.min(foodSubtotal, Math.max(0, input.discountValue || 0));
            discountRate = foodSubtotal > 0 ? Math.round(((discountAmount / foodSubtotal) * 100) * 100) / 100 : 0;
        }
        // Discount cannot exceed subtotal
        discountAmount = Math.min(foodSubtotal, discountAmount);
        const taxableAmount = Math.max(0, Math.round((foodSubtotal - discountAmount) * 100) / 100);
        // 3. Configurable GST Calculation (5% standard dining: 2.5% CGST + 2.5% SGST)
        const gstRate = settings?.taxRate ?? 5.0;
        const cgstAmount = Math.round(((taxableAmount * (gstRate / 2)) / 100) * 100) / 100;
        const sgstAmount = Math.round(((taxableAmount * (gstRate / 2)) / 100) * 100) / 100;
        const totalGst = Math.round((cgstAmount + sgstAmount) * 100) / 100;
        // 4. Service Charges if enabled
        const enableServiceCharge = input.enableServiceCharge ?? settings?.enableServiceCharge ?? false;
        const serviceChargeRate = enableServiceCharge
            ? (input.serviceChargeRate ?? settings?.serviceChargeRate ?? 5.0)
            : 0;
        const serviceChargeAmount = serviceChargeRate > 0
            ? Math.round(((foodSubtotal * serviceChargeRate) / 100) * 100) / 100
            : 0;
        // 5. Net Total & Rounding Adjustment
        const rawTotal = taxableAmount + totalGst + serviceChargeAmount;
        const enableRounding = input.enableRounding ?? settings?.enableRounding ?? true;
        const roundingAdjustment = enableRounding
            ? Math.round((Math.round(rawTotal) - rawTotal) * 100) / 100
            : 0;
        const finalAmount = Math.round((rawTotal + roundingAdjustment) * 100) / 100;
        // Generate Unique Invoice Number (INV-1001, etc.)
        const billCount = await prisma_js_1.default.bill.count();
        const invoiceNumber = `INV-${1000 + billCount + 1}`;
        // Execute in Prisma Transaction
        const newBill = await prisma_js_1.default.$transaction(async (tx) => {
            return await tx.bill.create({
                data: {
                    invoiceNumber,
                    orderId: order.id,
                    tableId: order.tableId,
                    foodSubtotal,
                    discountType,
                    discountRate,
                    discountAmount,
                    discountReason: input.discountReason || null,
                    taxableAmount,
                    gstRate,
                    cgstAmount,
                    sgstAmount,
                    totalGst,
                    serviceChargeRate,
                    serviceChargeAmount,
                    roundingAdjustment,
                    finalAmount,
                    paidAmount: 0,
                    balanceAmount: finalAmount,
                    status: 'PENDING',
                    isSplit: false,
                    splitCount: 1,
                    createdById: createdById || null,
                },
                include: {
                    table: true,
                    order: { include: { items: true } },
                    payments: { include: { receivedBy: true } },
                    splits: true,
                },
            });
        });
        const billDTO = this.formatBillDTO(newBill, settings);
        (0, socket_server_js_1.broadcastBillCreated)(billDTO);
        return billDTO;
    }
    /**
     * 2. Generate Simulated UPI Payment QR Code
     * Generates dynamic UPI URI with amount and invoice number, converts to QR Data URL,
     * explicitly labeled as simulated sandbox demo.
     */
    static async generateSimulatedUPIQr(billId, amountOverride) {
        const bill = await prisma_js_1.default.bill.findUnique({
            where: { id: billId },
            include: { table: true },
        });
        if (!bill) {
            throw new Error(`Bill not found with ID: ${billId}`);
        }
        if (bill.status === 'PAID' || bill.balanceAmount <= 0.001) {
            throw new Error(`Bill #${bill.invoiceNumber} is already paid in full.`);
        }
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        const amount = amountOverride && amountOverride > 0
            ? Math.min(bill.balanceAmount, amountOverride)
            : bill.balanceAmount;
        const payeeVpa = 'aura.restaurant@icici';
        const payeeName = settings?.restaurantName || 'Aura Grand Bistro';
        const upiUri = `upi://pay?pa=${payeeVpa}&pn=${encodeURIComponent(payeeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Bill ${bill.invoiceNumber}`)}`;
        const qrCodeDataUrl = await qrcode_1.default.toDataURL(upiUri, {
            margin: 1,
            width: 280,
            color: {
                dark: '#07080a',
                light: '#ffffff',
            },
        });
        return {
            upiUri,
            qrCodeDataUrl,
            payeeName,
            payeeVpa,
            amount,
            invoiceNumber: bill.invoiceNumber,
            isSimulated: true,
            simulatedDisclaimer: '⚠️ SIMULATED UPI TRANSACTION (TEST SANDBOX DEMO): This QR is for testing cashier checkout flows. It is not connected to a live banking gateway. Staff must simulate payment verification.',
        };
    }
    /**
     * 3. Process Payment (Cash or Simulated UPI)
     * Executed strictly inside ACID database transaction.
     * Prevents overpayment, duplicate payments, updates table status and order status.
     */
    static async processPayment(input, staffUserId) {
        const { billId, paymentMethod, amount } = input;
        if (amount <= 0) {
            throw new Error('Payment amount must be greater than zero.');
        }
        const result = await prisma_js_1.default.$transaction(async (tx) => {
            // 1. Fetch Bill with locking/fresh state
            const bill = await tx.bill.findUnique({
                where: { id: billId },
                include: {
                    table: true,
                    order: true,
                    splits: true,
                    payments: true,
                },
            });
            if (!bill) {
                throw new Error(`Bill not found with ID: ${billId}`);
            }
            // Guard: Duplicate payment check
            if (bill.status === 'PAID' || bill.balanceAmount <= 0.001) {
                throw new Error(`Duplicate Payment Blocked: Bill #${bill.invoiceNumber} has already been settled in full (Balance: ₹0.00).`);
            }
            // Guard: Overpayment check (allow 0.05 tolerance for floating precision)
            if (amount > bill.balanceAmount + 0.05) {
                throw new Error(`Payment amount (₹${amount}) exceeds outstanding bill balance (₹${bill.balanceAmount}).`);
            }
            // Find staff record if available
            let staffId = null;
            if (staffUserId) {
                const staff = await tx.staff.findFirst({ where: { userId: staffUserId } });
                if (staff)
                    staffId = staff.id;
            }
            // 2. Validate Payment Mode Particulars
            let tenderedAmount = null;
            let changeReturned = null;
            let upiVpa = null;
            let upiSimulatedRef = null;
            let isSimulated = false;
            let simulatedNote = null;
            let transactionRef = '';
            if (paymentMethod === 'CASH') {
                tenderedAmount = input.tenderedAmount !== undefined ? input.tenderedAmount : amount;
                if (tenderedAmount < amount) {
                    throw new Error(`Tendered cash (₹${tenderedAmount}) is less than required payment amount (₹${amount}).`);
                }
                changeReturned = Math.round((tenderedAmount - amount) * 100) / 100;
                transactionRef = `CASH-${Date.now().toString().slice(-6)}`;
            }
            else if (paymentMethod === 'SIMULATED_UPI') {
                isSimulated = true;
                simulatedNote = 'SIMULATED TEST TRANSACTION - NOT ACTUAL ONLINE PAYMENT';
                upiVpa = 'aura.restaurant@icici';
                upiSimulatedRef = `UPI-SIM-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
                transactionRef = upiSimulatedRef;
            }
            else {
                throw new Error(`Unsupported payment method: ${paymentMethod}`);
            }
            // 3. Create Payment Record
            const paymentCount = await tx.payment.count();
            const paymentNumber = `PAY-${1000 + paymentCount + 1}`;
            const payment = await tx.payment.create({
                data: {
                    paymentNumber,
                    billId: bill.id,
                    paymentMethod,
                    amount,
                    status: 'COMPLETED',
                    transactionRef,
                    tenderedAmount,
                    changeReturned,
                    upiVpa,
                    upiSimulatedRef,
                    isSimulated,
                    simulatedNote,
                    splitNumber: input.splitNumber || null,
                    receivedById: staffId,
                    notes: input.notes || null,
                },
                include: { receivedBy: true },
            });
            // 4. Handle Split Share update if paying specific split
            if (input.splitNumber) {
                const matchingSplit = bill.splits.find((s) => s.splitNumber === input.splitNumber && s.status !== 'PAID');
                if (matchingSplit) {
                    await tx.billSplit.update({
                        where: { id: matchingSplit.id },
                        data: {
                            status: 'PAID',
                            paidAt: new Date(),
                            paymentId: payment.id,
                        },
                    });
                }
            }
            // 5. Update Bill Balances
            const newPaidAmount = Math.round((bill.paidAmount + amount) * 100) / 100;
            const newBalanceAmount = Math.max(0, Math.round((bill.finalAmount - newPaidAmount) * 100) / 100);
            const isSettled = newBalanceAmount <= 0.01;
            const updatedBill = await tx.bill.update({
                where: { id: bill.id },
                data: {
                    paidAmount: newPaidAmount,
                    balanceAmount: newBalanceAmount,
                    status: isSettled ? 'PAID' : 'PARTIALLY_PAID',
                    paidAt: isSettled ? new Date() : null,
                },
                include: {
                    table: true,
                    order: { include: { items: true } },
                    payments: { include: { receivedBy: true } },
                    splits: true,
                },
            });
            // 6. If fully settled, close the Order and reset Table
            if (isSettled) {
                // Mark Order as COMPLETED
                await tx.order.update({
                    where: { id: bill.orderId },
                    data: { status: 'COMPLETED' },
                });
                // If table's active order matches this order, set table to CLEANING
                if (bill.table.activeOrderId === bill.orderId) {
                    await tx.restaurantTable.update({
                        where: { id: bill.tableId },
                        data: {
                            status: 'CLEANING',
                            activeOrderId: null,
                        },
                    });
                }
            }
            return { payment, updatedBill, changeReturned, isSettled };
        });
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        const formattedBill = this.formatBillDTO(result.updatedBill, settings);
        const formattedPayment = {
            id: result.payment.id,
            paymentNumber: result.payment.paymentNumber,
            billId: result.payment.billId,
            paymentMethod: result.payment.paymentMethod,
            amount: result.payment.amount,
            status: result.payment.status,
            transactionRef: result.payment.transactionRef,
            tenderedAmount: result.payment.tenderedAmount,
            changeReturned: result.payment.changeReturned,
            upiVpa: result.payment.upiVpa,
            upiSimulatedRef: result.payment.upiSimulatedRef,
            isSimulated: result.payment.isSimulated,
            simulatedNote: result.payment.simulatedNote,
            splitNumber: result.payment.splitNumber,
            receivedById: result.payment.receivedById,
            receivedByName: result.payment.receivedBy
                ? `${result.payment.receivedBy.firstName} ${result.payment.receivedBy.lastName}`
                : null,
            notes: result.payment.notes,
            createdAt: result.payment.createdAt.toISOString(),
        };
        // Broadcast live notifications
        (0, socket_server_js_1.broadcastPaymentCompleted)(formattedPayment);
        if (result.isSettled) {
            (0, socket_server_js_1.broadcastOrderStatusUpdated)({
                orderId: result.updatedBill.orderId,
                orderNumber: result.updatedBill.order.orderNumber,
                previousStatus: result.updatedBill.order.status,
                status: 'COMPLETED',
                tableId: result.updatedBill.tableId,
                tableNumber: result.updatedBill.table.tableNumber,
                tableName: result.updatedBill.table.name,
                section: result.updatedBill.table.section,
                updatedAt: new Date().toISOString(),
            });
        }
        return {
            payment: formattedPayment,
            bill: formattedBill,
            changeReturned: result.changeReturned !== null ? result.changeReturned : undefined,
        };
    }
    /**
     * 4. Split Bill
     * Divides remaining balance evenly across N diners (2 to 10), ensuring no rounding discrepancy.
     */
    static async splitBill(billId, splitCount) {
        if (splitCount < 2 || splitCount > 10) {
            throw new Error('Split count must be between 2 and 10.');
        }
        const updated = await prisma_js_1.default.$transaction(async (tx) => {
            const bill = await tx.bill.findUnique({
                where: { id: billId },
                include: { splits: true, payments: true },
            });
            if (!bill) {
                throw new Error(`Bill not found with ID: ${billId}`);
            }
            if (bill.status === 'PAID' || bill.balanceAmount <= 0.001) {
                throw new Error(`Cannot split an already settled bill (#${bill.invoiceNumber}).`);
            }
            // Check if any splits have already been paid
            const paidSplits = bill.splits.filter((s) => s.status === 'PAID');
            if (paidSplits.length > 0) {
                throw new Error('Cannot re-split a bill after partial split payments have already been recorded.');
            }
            // Delete existing pending splits
            await tx.billSplit.deleteMany({ where: { billId: bill.id } });
            // Calculate equal shares with remainder distribution on first share
            const totalToSplit = bill.balanceAmount;
            const baseShare = Math.floor((totalToSplit / splitCount) * 100) / 100;
            const remainder = Math.round((totalToSplit - baseShare * splitCount) * 100) / 100;
            const splitRecords = [];
            for (let i = 1; i <= splitCount; i++) {
                const shareAmount = i === 1 ? Math.round((baseShare + remainder) * 100) / 100 : baseShare;
                splitRecords.push({
                    billId: bill.id,
                    splitNumber: i,
                    shareAmount,
                    status: 'PENDING',
                });
            }
            await tx.billSplit.createMany({ data: splitRecords });
            return await tx.bill.update({
                where: { id: bill.id },
                data: {
                    isSplit: true,
                    splitCount,
                },
                include: {
                    table: true,
                    order: { include: { items: true } },
                    payments: { include: { receivedBy: true } },
                    splits: true,
                },
            });
        });
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        return this.formatBillDTO(updated, settings);
    }
    /**
     * 5. Get Bill by ID
     */
    static async getBillById(id) {
        const bill = await prisma_js_1.default.bill.findUnique({
            where: { id },
            include: {
                table: true,
                order: { include: { items: true } },
                payments: { include: { receivedBy: true } },
                splits: true,
            },
        });
        if (!bill) {
            throw new Error(`Invoice not found with ID: ${id}`);
        }
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        return this.formatBillDTO(bill, settings);
    }
    /**
     * 6. Get Bill by Order ID
     */
    static async getBillByOrderId(orderId) {
        const bill = await prisma_js_1.default.bill.findUnique({
            where: { orderId },
            include: {
                table: true,
                order: { include: { items: true } },
                payments: { include: { receivedBy: true } },
                splits: true,
            },
        });
        if (!bill)
            return null;
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        return this.formatBillDTO(bill, settings);
    }
    /**
     * 7. Get Billable Orders (Orders that are active/ready/served and not yet billed)
     */
    static async getBillableOrders() {
        const orders = await prisma_js_1.default.order.findMany({
            where: {
                status: { in: ['SERVED', 'READY', 'ACCEPTED', 'PREPARING', 'NEW'] },
                bill: null,
            },
            include: {
                items: true,
                table: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return orders.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            tableId: o.tableId,
            tableNumber: o.table.tableNumber,
            section: o.table.section,
            customerName: o.customerName,
            status: o.status,
            itemsCount: o.items.length,
            subtotal: Math.round(o.items.reduce((acc, i) => acc + i.price * i.quantity, 0) * 100) / 100,
            createdAt: o.createdAt.toISOString(),
        }));
    }
    /**
     * 8. Query Billing History & Filters
     */
    static async getBillingHistory(filter) {
        const page = Math.max(1, filter.page || 1);
        const limit = Math.max(1, Math.min(100, filter.limit || 20));
        const skip = (page - 1) * limit;
        const where = {};
        if (filter.status) {
            where.status = filter.status;
        }
        if (filter.paymentMethod) {
            where.payments = {
                some: { paymentMethod: filter.paymentMethod },
            };
        }
        if (filter.search) {
            const q = filter.search.trim();
            where.OR = [
                { invoiceNumber: { contains: q } },
                { order: { orderNumber: { contains: q } } },
                { order: { customerName: { contains: q } } },
            ];
        }
        if (filter.startDate || filter.endDate) {
            where.createdAt = {};
            if (filter.startDate)
                where.createdAt.gte = new Date(filter.startDate);
            if (filter.endDate)
                where.createdAt.lte = new Date(filter.endDate);
        }
        const [total, bills] = await Promise.all([
            prisma_js_1.default.bill.count({ where }),
            prisma_js_1.default.bill.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    table: true,
                    order: { include: { items: true } },
                    payments: { include: { receivedBy: true } },
                    splits: true,
                },
            }),
        ]);
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        const formattedBills = bills.map((b) => this.formatBillDTO(b, settings));
        return {
            bills: formattedBills,
            total,
            page,
            limit,
        };
    }
    /**
     * 9. Shift Billing Metrics
     */
    static async getBillingStats() {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const [billsToday, paymentsToday] = await Promise.all([
            prisma_js_1.default.bill.findMany({
                where: { createdAt: { gte: todayStart } },
            }),
            prisma_js_1.default.payment.findMany({
                where: { createdAt: { gte: todayStart }, status: 'COMPLETED' },
            }),
        ]);
        const cashRevenue = paymentsToday
            .filter((p) => p.paymentMethod === 'CASH')
            .reduce((sum, p) => sum + p.amount, 0);
        const simulatedUpiRevenue = paymentsToday
            .filter((p) => p.paymentMethod === 'SIMULATED_UPI')
            .reduce((sum, p) => sum + p.amount, 0);
        const todayRevenue = cashRevenue + simulatedUpiRevenue;
        const paidBillsCount = billsToday.filter((b) => b.status === 'PAID').length;
        const pendingBillsCount = billsToday.filter((b) => b.status !== 'PAID').length;
        const averageBillValue = billsToday.length > 0 ? Math.round((todayRevenue / billsToday.length) * 100) / 100 : 0;
        return {
            todayRevenue: Math.round(todayRevenue * 100) / 100,
            cashRevenue: Math.round(cashRevenue * 100) / 100,
            simulatedUpiRevenue: Math.round(simulatedUpiRevenue * 100) / 100,
            totalBillsToday: billsToday.length,
            paidBillsCount,
            pendingBillsCount,
            averageBillValue,
        };
    }
}
exports.BillingService = BillingService;
