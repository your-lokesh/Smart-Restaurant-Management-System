"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = void 0;
const requestLogger = (req, res, next) => {
    const start = Date.now();
    const { method, originalUrl } = req;
    res.on('finish', () => {
        const duration = Date.now() - start;
        const { statusCode } = res;
        const color = statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
        console.log(`[HTTP] ${method} ${originalUrl} ${color}${statusCode}\x1b[0m - ${duration}ms`);
    });
    next();
};
exports.requestLogger = requestLogger;
