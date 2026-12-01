"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = exports.httpServer = exports.app = void 0;
const http_1 = __importDefault(require("http"));
const app_js_1 = require("./app.js");
const env_js_1 = require("./config/env.js");
const socket_server_js_1 = require("./socket/socket.server.js");
const app = (0, app_js_1.createApp)();
exports.app = app;
const httpServer = http_1.default.createServer(app);
exports.httpServer = httpServer;
// Initialize Socket.IO Real-Time Engine
const io = (0, socket_server_js_1.initSocketServer)(httpServer);
exports.io = io;
const server = httpServer.listen(env_js_1.config.PORT, () => {
    console.log('---------------------------------------------------------');
    console.log(`🚀 Smart Restaurant API Server running in ${env_js_1.config.NODE_ENV} mode`);
    console.log(`🔗 Local Address: http://localhost:${env_js_1.config.PORT}`);
    console.log(`🩺 Health Check: http://localhost:${env_js_1.config.PORT}${env_js_1.config.API_PREFIX}/health`);
    console.log(`📊 Dashboard API: http://localhost:${env_js_1.config.PORT}${env_js_1.config.API_PREFIX}/v1/dashboard/stats`);
    console.log(`⚡ Socket.IO Gateway: Ready for Real-Time KDS Orders`);
    console.log('---------------------------------------------------------');
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received. Closing HTTP server gracefully.');
    io.close();
    server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
    });
});
process.on('SIGINT', () => {
    console.log('SIGINT signal received. Closing HTTP server gracefully.');
    io.close();
    server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
    });
});
