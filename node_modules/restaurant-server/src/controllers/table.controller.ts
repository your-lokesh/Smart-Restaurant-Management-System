import { Request, Response, NextFunction } from 'express';
import { TableService } from '../services/table.service.js';
import { TableStatus, TableSection } from '../types/table.js';

export const getTablesController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, status, section } = req.query;

    const tables = await TableService.getAllTables({
      search: search as string,
      status: status as TableStatus,
      section: section as TableSection,
    });

    res.status(200).json({
      success: true,
      count: tables.length,
      data: tables,
    });
  } catch (err) {
    next(err);
  }
};

export const getTableByIdController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const table = await TableService.getTableById(req.params.id);
    res.status(200).json({
      success: true,
      data: table,
    });
  } catch (err) {
    next(err);
  }
};

export const createTableController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const created = await TableService.createTable(req.body);
    res.status(201).json({
      success: true,
      message: `Table #${created.tableNumber} added to dining floor plan.`,
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const updateTableController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const updated = await TableService.updateTable(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: `Table #${updated.tableNumber} updated successfully.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteTableController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await TableService.deleteTable(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const updateStatusController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.body;
    if (!status) {
      res.status(400).json({ success: false, error: { message: 'Status field is required.' } });
      return;
    }

    const updated = await TableService.updateStatus(req.params.id, status as TableStatus);
    res.status(200).json({
      success: true,
      message: `Table #${updated.tableNumber} status set to ${status}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const assignWaiterController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { assignedWaiterId } = req.body;
    const updated = await TableService.assignWaiter(req.params.id, assignedWaiterId || null);
    res.status(200).json({
      success: true,
      message: `Waiter assigned to Table #${updated.tableNumber}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const updatePositionsController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { positions } = req.body;
    if (!Array.isArray(positions)) {
      res.status(400).json({ success: false, error: { message: 'Positions must be an array.' } });
      return;
    }

    const result = await TableService.updatePositions(positions);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const getTableStatsController = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await TableService.getTableStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
};
