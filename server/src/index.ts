import http from 'http';
import { createApp } from './app.js';
import { config } from './config/env.js';
import { initSocketServer } from './socket/socket.server.js';

const app = createApp();
const httpServer = http.createServer(app);

// Initialize Socket.IO Real-Time Engine
const io = initSocketServer(httpServer);

const server = httpServer.listen(config.PORT, () => {
  console.log('---------------------------------------------------------');
  console.log(`🚀 Smart Restaurant API Server running in ${config.NODE_ENV} mode`);
  console.log(`🔗 Local Address: http://localhost:${config.PORT}`);
  console.log(`🩺 Health Check: http://localhost:${config.PORT}${config.API_PREFIX}/health`);
  console.log(`📊 Dashboard API: http://localhost:${config.PORT}${config.API_PREFIX}/v1/dashboard/stats`);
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

export { app, httpServer, io };
