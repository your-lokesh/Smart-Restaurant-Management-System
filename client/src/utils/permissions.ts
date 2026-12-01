import { NavigationKey } from '../types/restaurant';
import { RoleName } from '../types/auth';

// Strict Role-Based Access Control matrix
export const ROLE_PERMISSIONS: Record<
  NavigationKey,
  {
    allowedRoles: RoleName[];
    description: string;
    restrictionReason: string;
  }
> = {
  dashboard: {
    allowedRoles: ['ADMIN', 'MANAGER', 'WAITER', 'KITCHEN', 'CASHIER'],
    description: 'Executive restaurant telemetry, sales charts, and table overview.',
    restrictionReason: 'All authenticated personnel can view general shift overview.',
  },
  'live-orders': {
    allowedRoles: ['ADMIN', 'MANAGER', 'WAITER', 'CASHIER'],
    description: 'High-throughput restaurant POS order management & bill settlement.',
    restrictionReason: 'Kitchen station personnel only interact with the KDS station.',
  },
  'table-layout': {
    allowedRoles: ['ADMIN', 'MANAGER', 'WAITER', 'CASHIER'],
    description: 'Floor seating, guest assignments, and turnaround times.',
    restrictionReason: 'Table floor seating is reserved for floor servers and cashiers.',
  },
  'kitchen-kds': {
    allowedRoles: ['ADMIN', 'MANAGER', 'KITCHEN'],
    description: 'Touchscreen kitchen pipeline, prep times, and dish bump station.',
    restrictionReason: 'Kitchen Display System is reserved for culinary staff and managers.',
  },
  billing: {
    allowedRoles: ['ADMIN', 'MANAGER', 'CASHIER', 'WAITER'],
    description: 'Cashier POS billing, split check calculations, GST invoice generation & payment settlement.',
    restrictionReason: 'Kitchen station personnel only interact with the KDS station.',
  },
  'menu-catalog': {
    allowedRoles: ['ADMIN', 'MANAGER', 'KITCHEN'],
    description: 'Digital menu catalog, recipe ingredients, and item 86-stockouts.',
    restrictionReason: 'Menu engineering and pricing is restricted to chefs and managers.',
  },
  inventory: {
    allowedRoles: ['ADMIN', 'MANAGER'],
    description: 'Recipe cost tracking, automated stock depletion, and supplier orders.',
    restrictionReason: 'Inventory procurement and raw costs are restricted to management.',
  },
  'staff-management': {
    allowedRoles: ['ADMIN', 'MANAGER'],
    description: 'Staff roster, hourly payroll rates, and shift schedules.',
    restrictionReason: 'Staff payroll and HR profiles are restricted to management.',
  },
  analytics: {
    allowedRoles: ['ADMIN', 'MANAGER'],
    description: 'Financial reports, P&L margin analysis, and server commission reports.',
    restrictionReason: 'Confidential financial statements are restricted to management.',
  },
  settings: {
    allowedRoles: ['ADMIN'],
    description: 'System configurations, peripheral hardware, and tax rates.',
    restrictionReason: 'Core system and printer configurations are restricted to System Administrators.',
  },
};

export function canAccessModule(role: RoleName, moduleKey: NavigationKey): boolean {
  const config = ROLE_PERMISSIONS[moduleKey];
  if (!config) return true;
  return config.allowedRoles.includes(role);
}
