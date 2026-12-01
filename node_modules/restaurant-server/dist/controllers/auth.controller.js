"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDemoAccountsController = exports.meController = exports.logoutController = exports.loginController = void 0;
const auth_service_js_1 = require("../services/auth.service.js");
const loginController = async (req, res, next) => {
    try {
        const { emailOrUsername, password } = req.body;
        if (!emailOrUsername || !password) {
            res.status(400).json({
                success: false,
                error: { message: 'Email/Username and Password are required.' },
            });
            return;
        }
        const result = await auth_service_js_1.AuthService.login(emailOrUsername, password);
        res.status(200).json({
            success: true,
            message: `Login successful. Welcome back, ${result.user.staff?.firstName || result.user.username}!`,
            data: result,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.loginController = loginController;
const logoutController = (req, res) => {
    // In JWT architecture, client discards the token. Server acknowledges.
    res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
    });
};
exports.logoutController = logoutController;
const meController = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthenticated.' });
            return;
        }
        const user = await auth_service_js_1.AuthService.getCurrentUser(req.user.userId);
        res.status(200).json({
            success: true,
            data: user,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.meController = meController;
const getDemoAccountsController = (_req, res) => {
    const accounts = auth_service_js_1.AuthService.getDemoAccounts();
    res.status(200).json({
        success: true,
        data: accounts,
    });
};
exports.getDemoAccountsController = getDemoAccountsController;
