import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';
import { AuthenticatedRequest } from '../types/auth.js';

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      res.status(400).json({
        success: false,
        error: { message: 'Email/Username and Password are required.' },
      });
      return;
    }

    const result = await AuthService.login(emailOrUsername, password);
    res.status(200).json({
      success: true,
      message: `Login successful. Welcome back, ${result.user.staff?.firstName || result.user.username}!`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const logoutController = (req: Request, res: Response): void => {
  // In JWT architecture, client discards the token. Server acknowledges.
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

export const meController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthenticated.' });
      return;
    }

    const user = await AuthService.getCurrentUser(req.user.userId);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

export const getDemoAccountsController = (_req: Request, res: Response): void => {
  const accounts = AuthService.getDemoAccounts();
  res.status(200).json({
    success: true,
    data: accounts,
  });
};
