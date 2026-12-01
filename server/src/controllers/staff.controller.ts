import { Response, NextFunction } from 'express';
import prisma from '../db/prisma.js';
import { AuthenticatedRequest } from '../types/auth.js';

export const getStaffList = async (
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const staffMembers = await prisma.staff.findMany({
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
  } catch (err) {
    next(err);
  }
};
