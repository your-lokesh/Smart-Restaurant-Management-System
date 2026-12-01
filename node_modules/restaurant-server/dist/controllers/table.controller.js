"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTableStatsController = exports.updatePositionsController = exports.assignWaiterController = exports.updateStatusController = exports.deleteTableController = exports.updateTableController = exports.createTableController = exports.getTableByIdController = exports.getTablesController = void 0;
const table_service_js_1 = require("../services/table.service.js");
const getTablesController = async (req, res, next) => {
    try {
        const { search, status, section } = req.query;
        const tables = await table_service_js_1.TableService.getAllTables({
            search: search,
            status: status,
            section: section,
        });
        res.status(200).json({
            success: true,
            count: tables.length,
            data: tables,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getTablesController = getTablesController;
const getTableByIdController = async (req, res, next) => {
    try {
        const table = await table_service_js_1.TableService.getTableById(req.params.id);
        res.status(200).json({
            success: true,
            data: table,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getTableByIdController = getTableByIdController;
const createTableController = async (req, res, next) => {
    try {
        const created = await table_service_js_1.TableService.createTable(req.body);
        res.status(201).json({
            success: true,
            message: `Table #${created.tableNumber} added to dining floor plan.`,
            data: created,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.createTableController = createTableController;
const updateTableController = async (req, res, next) => {
    try {
        const updated = await table_service_js_1.TableService.updateTable(req.params.id, req.body);
        res.status(200).json({
            success: true,
            message: `Table #${updated.tableNumber} updated successfully.`,
            data: updated,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.updateTableController = updateTableController;
const deleteTableController = async (req, res, next) => {
    try {
        const result = await table_service_js_1.TableService.deleteTable(req.params.id);
        res.status(200).json(result);
    }
    catch (err) {
        next(err);
    }
};
exports.deleteTableController = deleteTableController;
const updateStatusController = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!status) {
            res.status(400).json({ success: false, error: { message: 'Status field is required.' } });
            return;
        }
        const updated = await table_service_js_1.TableService.updateStatus(req.params.id, status);
        res.status(200).json({
            success: true,
            message: `Table #${updated.tableNumber} status set to ${status}.`,
            data: updated,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.updateStatusController = updateStatusController;
const assignWaiterController = async (req, res, next) => {
    try {
        const { assignedWaiterId } = req.body;
        const updated = await table_service_js_1.TableService.assignWaiter(req.params.id, assignedWaiterId || null);
        res.status(200).json({
            success: true,
            message: `Waiter assigned to Table #${updated.tableNumber}.`,
            data: updated,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.assignWaiterController = assignWaiterController;
const updatePositionsController = async (req, res, next) => {
    try {
        const { positions } = req.body;
        if (!Array.isArray(positions)) {
            res.status(400).json({ success: false, error: { message: 'Positions must be an array.' } });
            return;
        }
        const result = await table_service_js_1.TableService.updatePositions(positions);
        res.status(200).json(result);
    }
    catch (err) {
        next(err);
    }
};
exports.updatePositionsController = updatePositionsController;
const getTableStatsController = async (_req, res, next) => {
    try {
        const stats = await table_service_js_1.TableService.getTableStats();
        res.status(200).json({
            success: true,
            data: stats,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getTableStatsController = getTableStatsController;
