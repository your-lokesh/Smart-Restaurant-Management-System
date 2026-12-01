"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizePermissions = exports.authorizeRoles = exports.authenticateJWT = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_js_1 = require("../config/env.js");
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
            success: false,
            error: {
                message: 'Authentication required. Missing or malformed Bearer token.',
                code: 'UNAUTHENTICATED',
            },
        });
        return;
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_js_1.config.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (err) {
        const isExpired = err instanceof jsonwebtoken_1.default.TokenExpiredError;
        res.status(401).json({
            success: false,
            error: {
                message: isExpired ? 'Authentication token has expired. Please log in again.' : 'Invalid authentication token.',
                code: isExpired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
            },
        });
    }
};
exports.authenticateJWT = authenticateJWT;
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: { message: 'Authentication required.', code: 'UNAUTHENTICATED' },
            });
            return;
        }
        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                error: {
                    message: `Access denied. Role '${req.user.role}' is not authorized to access this resource. Required: [${allowedRoles.join(', ')}]`,
                    code: 'FORBIDDEN',
                    userRole: req.user.role,
                    requiredRoles: allowedRoles,
                },
            });
            return;
        }
        next();
    };
};
exports.authorizeRoles = authorizeRoles;
const authorizePermissions = (...requiredPermissions) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: { message: 'Authentication required.', code: 'UNAUTHENTICATED' },
            });
            return;
        }
        // Admin role has implicit wildcard access
        if (req.user.role === 'ADMIN') {
            next();
            return;
        }
        const hasPermission = requiredPermissions.every((perm) => req.user.permissions.includes(perm));
        if (!hasPermission) {
            res.status(403).json({
                success: false,
                error: {
                    message: 'Access denied. You lack the necessary permissions for this action.',
                    code: 'INSUFFICIENT_PERMISSIONS',
                    required: requiredPermissions,
                },
            });
            return;
        }
        next();
    };
};
exports.authorizePermissions = authorizePermissions;
