"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const env_js_1 = require("./config/env.js");
const logger_js_1 = require("./middleware/logger.js");
const errorHandler_js_1 = require("./middleware/errorHandler.js");
const index_js_1 = __importDefault(require("./routes/index.js"));
const createApp = () => {
    const app = (0, express_1.default)();
    // Middleware
    app.use((0, cors_1.default)({
        origin: [env_js_1.config.CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    }));
    app.use(express_1.default.json());
    app.use(express_1.default.urlencoded({ extended: true }));
    app.use(logger_js_1.requestLogger);
    // Static uploads directory (for menu photos, avatar images)
    app.use('/uploads', express_1.default.static(path_1.default.join(process.cwd(), 'uploads')));
    // Mount API Routes
    app.use(env_js_1.config.API_PREFIX, index_js_1.default);
    // Fallback 404 handler for API routes
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            message: `Resource ${req.originalUrl} not found on this server.`,
        });
    });
    // Centralized Error Handler
    app.use(errorHandler_js_1.errorHandler);
    return app;
};
exports.createApp = createApp;
