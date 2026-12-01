import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import prisma from '../db/prisma.js';
import { config } from '../config/env.js';
import { JWTPayload, SafeUser, LoginResponse, DemoAccountInfo } from '../types/auth.js';

export class AuthService {
  public static async login(emailOrUsername: string, password: string): Promise<LoginResponse> {
    const user = await prisma.user.findFirst({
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

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw { statusCode: 401, message: 'Invalid credentials. Password incorrect.' };
    }

    // Parse granted permissions
    let permissions: string[] = [];
    try {
      permissions = JSON.parse(user.role.permissions);
    } catch {
      permissions = [];
    }

    // Generate JWT
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      username: user.username,
      role: user.role.name,
      permissions,
    };

    const token = jwt.sign(payload, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });

    // Update lastLoginAt
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const safeUser: SafeUser = {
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

  public static async getCurrentUser(userId: string): Promise<SafeUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: true,
        staff: true,
      },
    });

    if (!user) {
      throw { statusCode: 404, message: 'User not found.' };
    }

    let permissions: string[] = [];
    try {
      permissions = JSON.parse(user.role.permissions);
    } catch {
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

  public static getDemoAccounts(): DemoAccountInfo[] {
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
