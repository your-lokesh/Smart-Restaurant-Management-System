"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImageController = exports.getMenuStatsController = exports.toggleAvailabilityController = exports.deleteMenuItemController = exports.updateMenuItemController = exports.createMenuItemController = exports.getMenuItemByIdController = exports.createCategoryController = exports.getCategoriesController = exports.getMenuItemsController = void 0;
const menu_service_js_1 = require("../services/menu.service.js");
const getMenuItemsController = async (req, res, next) => {
    try {
        const { categoryId, search, isVeg, isAvailable } = req.query;
        const items = await menu_service_js_1.MenuService.getMenuItems({
            categoryId: categoryId,
            search: search,
            isVeg: isVeg !== undefined ? isVeg === 'true' : undefined,
            isAvailable: isAvailable !== undefined ? isAvailable === 'true' : undefined,
        });
        res.status(200).json({
            success: true,
            count: items.length,
            data: items,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getMenuItemsController = getMenuItemsController;
const getCategoriesController = async (_req, res, next) => {
    try {
        const categories = await menu_service_js_1.MenuService.getAllCategories();
        res.status(200).json({
            success: true,
            data: categories,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getCategoriesController = getCategoriesController;
const createCategoryController = async (req, res, next) => {
    try {
        const created = await menu_service_js_1.MenuService.createCategory(req.body);
        res.status(201).json({
            success: true,
            message: `Category '${created.name}' created successfully.`,
            data: created,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.createCategoryController = createCategoryController;
const getMenuItemByIdController = async (req, res, next) => {
    try {
        const item = await menu_service_js_1.MenuService.getMenuItemById(req.params.id);
        res.status(200).json({
            success: true,
            data: item,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getMenuItemByIdController = getMenuItemByIdController;
const createMenuItemController = async (req, res, next) => {
    try {
        const created = await menu_service_js_1.MenuService.createMenuItem(req.body);
        res.status(201).json({
            success: true,
            message: `Dish '${created.name}' added to menu.`,
            data: created,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.createMenuItemController = createMenuItemController;
const updateMenuItemController = async (req, res, next) => {
    try {
        const updated = await menu_service_js_1.MenuService.updateMenuItem(req.params.id, req.body);
        res.status(200).json({
            success: true,
            message: `Dish '${updated.name}' updated successfully.`,
            data: updated,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.updateMenuItemController = updateMenuItemController;
const deleteMenuItemController = async (req, res, next) => {
    try {
        const result = await menu_service_js_1.MenuService.deleteMenuItem(req.params.id);
        res.status(200).json(result);
    }
    catch (err) {
        next(err);
    }
};
exports.deleteMenuItemController = deleteMenuItemController;
const toggleAvailabilityController = async (req, res, next) => {
    try {
        const result = await menu_service_js_1.MenuService.toggleAvailability(req.params.id);
        res.status(200).json(result);
    }
    catch (err) {
        next(err);
    }
};
exports.toggleAvailabilityController = toggleAvailabilityController;
const getMenuStatsController = async (_req, res, next) => {
    try {
        const stats = await menu_service_js_1.MenuService.getMenuStats();
        res.status(200).json({
            success: true,
            data: stats,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getMenuStatsController = getMenuStatsController;
const uploadImageController = (req, res) => {
    if (!req.file) {
        res.status(400).json({
            success: false,
            error: { message: 'No image file uploaded or invalid file format.' },
        });
        return;
    }
    const publicUrl = `/uploads/menu/${req.file.filename}`;
    res.status(200).json({
        success: true,
        message: 'Food image uploaded successfully.',
        data: {
            filename: req.file.filename,
            url: publicUrl,
            size: req.file.size,
        },
    });
};
exports.uploadImageController = uploadImageController;
