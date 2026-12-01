import { Response, NextFunction } from 'express';
import prisma from '../db/prisma.js';
import { AuthenticatedRequest } from '../types/auth.js';

export const getSettings = async (
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const settings = await prisma.restaurantSettings.findFirst();
    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const existing = await prisma.restaurantSettings.findFirst();
    const updated = await prisma.restaurantSettings.update({
      where: { id: existing?.id },
      data: req.body,
    });

    res.status(200).json({
      success: true,
      message: 'Restaurant settings updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};
