"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStaffList = void 0;
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
const getStaffList = async (_req, res, next) => {
    try {
        const staffMembers = await prisma_js_1.default.staff.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        isActive: true,
                        lastLoginAt: true,
                        role: {
                            select: {
                                id: true,
                                name: true,
                                displayName: true,
                            },
                        },
                    },
                },
            },
            orderBy: { employeeId: 'asc' },
        });
        res.status(200).json({
            success: true,
            data: staffMembers,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getStaffList = getStaffList;
