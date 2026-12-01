"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSettings = exports.getSettings = void 0;
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
const getSettings = async (_req, res, next) => {
    try {
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        res.status(200).json({
            success: true,
            data: settings,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getSettings = getSettings;
const updateSettings = async (req, res, next) => {
    try {
        const existing = await prisma_js_1.default.restaurantSettings.findFirst();
        const updated = await prisma_js_1.default.restaurantSettings.update({
            where: { id: existing?.id },
            data: req.body,
        });
        res.status(200).json({
            success: true,
            message: 'Restaurant settings updated successfully.',
            data: updated,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.updateSettings = updateSettings;
