"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
const env_js_1 = require("../config/env.js");
class AuthService {
    static async login(emailOrUsername, password) {
        const user = await prisma_js_1.default.user.findFirst({
            where: {
                OR: [
                    { email: emailOrUsername.toLowerCase().trim() },
                    { username: emailOrUsername.toLowerCase().trim() },
                ],
            },
            include: {
                role: true,
                staff: true,
            },
        });
        if (!user) {
            throw { statusCode: 401, message: 'Invalid credentials. User not found.' };
        }
        if (!user.isActive) {
            throw { statusCode: 403, message: 'Account has been deactivated. Please contact an administrator.' };
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            throw { statusCode: 401, message: 'Invalid credentials. Password incorrect.' };
        }
        // Parse granted permissions
        let permissions = [];
        try {
            permissions = JSON.parse(user.role.permissions);
        }
        catch {
            permissions = [];
        }
        // Generate JWT
        const payload = {
            userId: user.id,
            email: user.email,
            username: user.username,
            role: user.role.name,
            permissions,
        };
        const token = jsonwebtoken_1.default.sign(payload, env_js_1.config.JWT_SECRET, {
            expiresIn: env_js_1.config.JWT_EXPIRES_IN,
        });
        // Update lastLoginAt
        await prisma_js_1.default.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });
        const safeUser = {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role.name,
            roleDisplayName: user.role.displayName,
            permissions,
            isActive: user.isActive,
            lastLoginAt: new Date(),
            staff: user.staff
                ? {
                    id: user.staff.id,
                    employeeId: user.staff.employeeId,
                    firstName: user.staff.firstName,
                    lastName: user.staff.lastName,
                    phone: user.staff.phone,
                    position: user.staff.position,
                    shift: user.staff.shift,
                    hourlyRate: user.staff.hourlyRate,
                    status: user.staff.status,
                }
                : null,
        };
        return { token, user: safeUser };
    }
    static async getCurrentUser(userId) {
        const user = await prisma_js_1.default.user.findUnique({
            where: { id: userId },
            include: {
                role: true,
                staff: true,
            },
        });
        if (!user) {
            throw { statusCode: 404, message: 'User not found.' };
        }
        let permissions = [];
        try {
            permissions = JSON.parse(user.role.permissions);
        }
        catch {
            permissions = [];
        }
        return {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role.name,
            roleDisplayName: user.role.displayName,
            permissions,
            isActive: user.isActive,
            lastLoginAt: user.lastLoginAt,
            staff: user.staff
                ? {
                    id: user.staff.id,
                    employeeId: user.staff.employeeId,
                    firstName: user.staff.firstName,
                    lastName: user.staff.lastName,
                    phone: user.staff.phone,
                    position: user.staff.position,
                    shift: user.staff.shift,
                    hourlyRate: user.staff.hourlyRate,
                    status: user.staff.status,
                }
                : null,
        };
    }
    static getDemoAccounts() {
        return [
            {
                role: 'ADMIN',
                roleDisplayName: 'System Administrator',
                email: 'admin@restaurant.com',
                username: 'admin',
                name: 'Marco Rossi',
                position: 'Head Executive Chef & Admin',
                allowedAreas: ['Dashboard', 'Live Orders', 'Tables', 'KDS', 'Menu', 'Inventory', 'Staff', 'Analytics', 'Settings'],
                restrictedAreas: [],
            },
            {
                role: 'MANAGER',
                roleDisplayName: 'General Manager',
                email: 'manager@restaurant.com',
                username: 'manager',
                name: 'Sarah Jenkins',
                position: 'Floor Operations Manager',
                allowedAreas: ['Dashboard', 'Live Orders', 'Tables', 'KDS', 'Menu', 'Inventory', 'Staff', 'Analytics'],
                restrictedAreas: ['System-level Hardware/API Settings'],
            },
            {
                role: 'WAITER',
                roleDisplayName: 'Floor Waiter',
                email: 'waiter@restaurant.com',
                username: 'waiter',
                name: 'Liam Vance',
                position: 'Lead Floor Waiter',
                allowedAreas: ['Dashboard', 'Live Orders & POS', 'Table Seating Management'],
                restrictedAreas: ['Inventory & Stock', 'Staff Payroll', 'Analytics & Reports', 'Settings'],
            },
            {
                role: 'KITCHEN',
                roleDisplayName: 'Kitchen Staff / Chef',
                email: 'kitchen@restaurant.com',
                username: 'kitchen',
                name: 'Carlos Mendez',
                position: 'Executive Sous Chef',
                allowedAreas: ['Dashboard', 'Kitchen Display System (KDS)', 'Menu & Recipes'],
                restrictedAreas: ['POS Billing', 'Table Seating', 'Staff Payroll', 'Analytics', 'Settings'],
            },
            {
                role: 'CASHIER',
                roleDisplayName: 'POS Cashier',
                email: 'cashier@restaurant.com',
                username: 'cashier',
                name: 'Emily Wong',
                position: 'Senior Cashier & Checkout Specialist',
                allowedAreas: ['Dashboard', 'Live Orders & POS Checkout', 'Table Layout Status'],
                restrictedAreas: ['Kitchen Station Dispatch', 'Staff Management', 'Inventory', 'Settings'],
            },
        ];
    }
}
exports.AuthService = AuthService;
