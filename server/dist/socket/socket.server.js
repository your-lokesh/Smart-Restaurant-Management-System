"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.broadcastFeedbackCreated = exports.broadcastPaymentCompleted = exports.broadcastBillCreated = exports.broadcastServiceRequestUpdated = exports.broadcastServiceRequestCreated = exports.broadcastOrderStatusUpdated = exports.broadcastNewOrder = exports.getIO = exports.initSocketServer = void 0;
const socket_io_1 = require("socket.io");
const env_js_1 = require("../config/env.js");
let io = null;
const initSocketServer = (httpServer) => {
    io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: [env_js_1.config.CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173', '*'],
            methods: ['GET', 'POST', 'PATCH'],
            credentials: true,
        },
        transports: ['websocket', 'polling'],
    });
    io.on('connection', (socket) => {
        console.log(`[Socket.IO] Client connected: ${socket.id} (Total: ${io?.engine.clientsCount})`);
        // Optional: allow client to join specific roles/rooms (e.g. 'kitchen', 'waiter', 'admin')
        socket.on('join:room', (room) => {
            socket.join(room);
            console.log(`[Socket.IO] Client ${socket.id} joined room: ${room}`);
        });
        socket.on('disconnect', (reason) => {
            console.log(`[Socket.IO] Client disconnected: ${socket.id} (Reason: ${reason})`);
        });
    });
    return io;
};
exports.initSocketServer = initSocketServer;
const getIO = () => {
    if (!io) {
        throw new Error('Socket.IO has not been initialized. Call initSocketServer first.');
    }
    return io;
};
exports.getIO = getIO;
const broadcastNewOrder = (order) => {
    try {
        if (io) {
            console.log(`[Socket.IO] Emitting 'order:new' for Order #${order.orderNumber} (Table #${order.tableNumber || order.table?.tableNumber})`);
            io.emit('order:new', order);
        }
    }
    catch (err) {
        console.error('[Socket.IO] Failed to emit order:new:', err);
    }
};
exports.broadcastNewOrder = broadcastNewOrder;
const broadcastOrderStatusUpdated = (payload) => {
    try {
        if (io) {
            console.log(`[Socket.IO] Emitting 'order:status_updated' for Order #${payload.orderNumber} -> ${payload.status}`);
            io.emit('order:status_updated', payload);
        }
    }
    catch (err) {
        console.error('[Socket.IO] Failed to emit order:status_updated:', err);
    }
};
exports.broadcastOrderStatusUpdated = broadcastOrderStatusUpdated;
const broadcastServiceRequestCreated = (payload) => {
    try {
        if (io) {
            console.log(`[Socket.IO] Emitting 'service:request_created' for Table #${payload.tableNumber} (${payload.requestType})`);
            io.emit('service:request_created', payload);
        }
    }
    catch (err) {
        console.error('[Socket.IO] Failed to emit service:request_created:', err);
    }
};
exports.broadcastServiceRequestCreated = broadcastServiceRequestCreated;
const broadcastServiceRequestUpdated = (payload) => {
    try {
        if (io) {
            console.log(`[Socket.IO] Emitting 'service:request_updated' for Table #${payload.tableNumber} -> ${payload.status}`);
            io.emit('service:request_updated', payload);
        }
    }
    catch (err) {
        console.error('[Socket.IO] Failed to emit service:request_updated:', err);
    }
};
exports.broadcastServiceRequestUpdated = broadcastServiceRequestUpdated;
const broadcastBillCreated = (bill) => {
    try {
        if (io) {
            console.log(`[Socket.IO] Emitting 'billing:bill_created' for Invoice #${bill.invoiceNumber} (Table #${bill.tableNumber || bill.table?.tableNumber})`);
            io.emit('billing:bill_created', bill);
        }
    }
    catch (err) {
        console.error('[Socket.IO] Failed to emit billing:bill_created:', err);
    }
};
exports.broadcastBillCreated = broadcastBillCreated;
const broadcastPaymentCompleted = (payment) => {
    try {
        if (io) {
            console.log(`[Socket.IO] Emitting 'billing:payment_completed' for Ref #${payment.transactionRef} (Amount: ₹${payment.amount})`);
            io.emit('billing:payment_completed', payment);
        }
    }
    catch (err) {
        console.error('[Socket.IO] Failed to emit billing:payment_completed:', err);
    }
};
exports.broadcastPaymentCompleted = broadcastPaymentCompleted;
const broadcastFeedbackCreated = (feedback) => {
    try {
        if (io) {
            console.log(`[Socket.IO] Emitting 'feedback:new' rating: ${feedback.overallRating}★`);
            io.emit('feedback:new', feedback);
        }
    }
    catch (err) {
        console.error('[Socket.IO] Failed to emit feedback:new:', err);
    }
};
exports.broadcastFeedbackCreated = broadcastFeedbackCreated;
