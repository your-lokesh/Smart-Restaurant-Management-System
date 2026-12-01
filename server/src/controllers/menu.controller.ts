import { Request, Response, NextFunction } from 'express';
import { MenuService } from '../services/menu.service.js';

export const getMenuItemsController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { categoryId, search, isVeg, isAvailable } = req.query;

    const items = await MenuService.getMenuItems({
      categoryId: categoryId as string,
      search: search as string,
      isVeg: isVeg !== undefined ? isVeg === 'true' : undefined,
      isAvailable: isAvailable !== undefined ? isAvailable === 'true' : undefined,
    });

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (err) {
    next(err);
  }
};

export const getCategoriesController = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const categories = await MenuService.getAllCategories();
    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (err) {
    next(err);
  }
};

export const createCategoryController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const created = await MenuService.createCategory(req.body);
    res.status(201).json({
      success: true,
      message: `Category '${created.name}' created successfully.`,
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const getMenuItemByIdController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const item = await MenuService.getMenuItemById(req.params.id);
    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (err) {
    next(err);
  }
};

export const createMenuItemController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const created = await MenuService.createMenuItem(req.body);
    res.status(201).json({
      success: true,
      message: `Dish '${created.name}' added to menu.`,
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const updateMenuItemController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const updated = await MenuService.updateMenuItem(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: `Dish '${updated.name}' updated successfully.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteMenuItemController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await MenuService.deleteMenuItem(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const toggleAvailabilityController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await MenuService.toggleAvailability(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const getMenuStatsController = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await MenuService.getMenuStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
};

export const uploadImageController = (req: Request, res: Response): void => {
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
