"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingController = void 0;
const billing_service_js_1 = require("../services/billing.service.js");
class BillingController {
    /**
     * POST /api/v1/billing/generate
     * Generates a tax invoice from an active customer order
     */
    static async generateBill(req, res) {
        try {
            const { orderId, discountType, discountValue, discountReason, enableServiceCharge, serviceChargeRate, enableRounding } = req.body;
            if (!orderId) {
                res.status(400).json({ success: false, message: 'orderId is required.' });
                return;
            }
            const userId = req.user?.userId;
            const bill = await billing_service_js_1.BillingService.generateBill({
                orderId,
                discountType,
                discountValue: discountValue ? Number(discountValue) : undefined,
                discountReason,
                enableServiceCharge: enableServiceCharge !== undefined ? Boolean(enableServiceCharge) : undefined,
                serviceChargeRate: serviceChargeRate ? Number(serviceChargeRate) : undefined,
                enableRounding: enableRounding !== undefined ? Boolean(enableRounding) : undefined,
            }, userId);
            res.status(201).json({
                success: true,
                message: `Invoice #${bill.invoiceNumber} generated successfully.`,
                data: bill,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to generate bill.';
            const statusCode = message.includes('Duplicate Billing') ? 400 : 400;
            res.status(statusCode).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/billing/invoices/:id
     */
    static async getBillById(req, res) {
        try {
            const { id } = req.params;
            const bill = await billing_service_js_1.BillingService.getBillById(id);
            res.status(200).json({ success: true, data: bill });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Invoice not found.';
            res.status(404).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/billing/orders/:orderId/bill
     */
    static async getBillByOrderId(req, res) {
        try {
            const { orderId } = req.params;
            const bill = await billing_service_js_1.BillingService.getBillByOrderId(orderId);
            if (!bill) {
                res.status(404).json({ success: false, message: 'No bill generated for this order yet.' });
                return;
            }
            res.status(200).json({ success: true, data: bill });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to retrieve bill.';
            res.status(400).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/billing/billable-orders
     */
    static async getBillableOrders(req, res) {
        try {
            const orders = await billing_service_js_1.BillingService.getBillableOrders();
            res.status(200).json({ success: true, data: orders });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to retrieve billable orders.';
            res.status(500).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/billing/invoices/:id/upi-qr
     * Generates dynamic Simulated UPI QR code payload
     */
    static async getSimulatedUPIQr(req, res) {
        try {
            const { id } = req.params;
            const amountOverride = req.query.amount ? Number(req.query.amount) : undefined;
            const upiData = await billing_service_js_1.BillingService.generateSimulatedUPIQr(id, amountOverride);
            res.status(200).json({ success: true, data: upiData });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to generate simulated UPI QR.';
            res.status(400).json({ success: false, message });
        }
    }
    /**
     * POST /api/v1/billing/pay
     * Processes Cash or Simulated UPI payment inside database transaction
     */
    static async processPayment(req, res) {
        try {
            const { billId, paymentMethod, amount, tenderedAmount, splitNumber, notes } = req.body;
            if (!billId || !paymentMethod || amount === undefined) {
                res.status(400).json({
                    success: false,
                    message: 'billId, paymentMethod, and amount are required.',
                });
                return;
            }
            const userId = req.user?.userId;
            const result = await billing_service_js_1.BillingService.processPayment({
                billId,
                paymentMethod,
                amount: Number(amount),
                tenderedAmount: tenderedAmount !== undefined ? Number(tenderedAmount) : undefined,
                splitNumber: splitNumber ? Number(splitNumber) : undefined,
                notes,
            }, userId);
            res.status(200).json({
                success: true,
                message: `Payment of ₹${result.payment.amount} recorded successfully (${result.payment.paymentMethod}).`,
                data: result,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to process payment.';
            res.status(400).json({ success: false, message });
        }
    }
    /**
     * POST /api/v1/billing/invoices/:id/split
     */
    static async splitBill(req, res) {
        try {
            const { id } = req.params;
            const { splitCount } = req.body;
            if (!splitCount || Number(splitCount) < 2) {
                res.status(400).json({
                    success: false,
                    message: 'splitCount must be an integer >= 2.',
                });
                return;
            }
            const updatedBill = await billing_service_js_1.BillingService.splitBill(id, Number(splitCount));
            res.status(200).json({
                success: true,
                message: `Bill split into ${splitCount} equal shares successfully.`,
                data: updatedBill,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to split bill.';
            res.status(400).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/billing/history
     */
    static async getBillingHistory(req, res) {
        try {
            const { status, paymentMethod, search, startDate, endDate, page, limit } = req.query;
            const history = await billing_service_js_1.BillingService.getBillingHistory({
                status: status,
                paymentMethod: paymentMethod,
                search: search,
                startDate: startDate,
                endDate: endDate,
                page: page ? Number(page) : undefined,
                limit: limit ? Number(limit) : undefined,
            });
            res.status(200).json({ success: true, data: history });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to fetch billing history.';
            res.status(500).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/billing/stats
     */
    static async getBillingStats(req, res) {
        try {
            const stats = await billing_service_js_1.BillingService.getBillingStats();
            res.status(200).json({ success: true, data: stats });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to fetch billing metrics.';
            res.status(500).json({ success: false, message });
        }
    }
}
exports.BillingController = BillingController;
