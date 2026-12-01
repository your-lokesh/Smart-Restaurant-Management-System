import React, { useState, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  Clock,
  PlusCircle,
  Sparkles,
  LogOut,
  UserCheck,
  ChevronDown,
} from 'lucide-react';
import { SystemHealthIndicator } from '../common/SystemHealthIndicator';
import { UseBackendHealthResult } from '../../hooks/useBackendHealth';
import { NavigationKey } from '../../types/restaurant';
import { useAuth } from '../../context/AuthContext';
import { RoleName } from '../../types/auth';

interface TopbarProps {
  onToggleMobileSidebar: () => void;
  healthState: UseBackendHealthResult;
  onOpenQuickOrder?: () => void;
  currentKey: NavigationKey;
}

const ROLES_LIST: { role: RoleName; label: string; desc: string }[] = [
  { role: 'ADMIN', label: 'Admin (Full)', desc: 'Marco Rossi' },
  { role: 'MANAGER', label: 'General Manager', desc: 'Sarah Jenkins' },
  { role: 'WAITER', label: 'Floor Waiter', desc: 'Liam Vance' },
  { role: 'KITCHEN', label: 'Kitchen Chef', desc: 'Carlos Mendez' },
  { role: 'CASHIER', label: 'POS Cashier', desc: 'Emily Wong' },
];

export const Topbar: React.FC<TopbarProps> = ({
  onToggleMobileSidebar,
  healthState,
  onOpenQuickOrder,
  currentKey,
}) => {
  const { user, logout, switchDemoRole } = useAuth();
  const [currentTime, setCurrentTime] = useState<string>('');
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const pageTitles: Record<NavigationKey, string> = {
    dashboard: 'Dashboard Overview',
    'live-orders': 'Live Orders & Billing Engine (v2)',
    'table-layout': 'Floor & Table Layout (v2)',
    'kitchen-kds': 'Kitchen Display System KDS (v6)',
    billing: 'Billing & POS Settlement (v8)',
    'menu-catalog': 'Menu & Recipe Catalog (v4)',
    inventory: 'Stock & Inventory Management (v2)',
    analytics: 'Analytics & Financial Reports (v2)',
    'staff-management': 'Staff Roster & Time Clock (v2)',
    settings: 'System & Peripheral Settings (v2)',
  };

  const roleBadgeColors: Record<RoleName, string> = {
    ADMIN: 'bg-[#ff620025] text-[#ff771f] border-[#ff620050]',
    MANAGER: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    WAITER: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    KITCHEN: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    CASHIER: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  };

  return (
    <header className="sticky top-0 z-30 h-20 bg-[#0c0d11]/90 backdrop-blur-md border-b border-[#1c1e27] px-4 sm:px-8 flex items-center justify-between">
      {/* Left: Mobile hamburger & breadcrumb */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-xl bg-[#161821] border border-[#262835] text-neutral-300 hover:text-white transition"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
              {pageTitles[currentKey] || 'Dashboard'}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#181a24] text-[10px] font-mono text-neutral-400 border border-[#272a38]">
              <Sparkles className="w-3 h-3 text-[#ff6200]" />
              Evening Service
            </span>
          </div>
          <p className="text-xs text-neutral-400 hidden sm:block">
            Real-time revenue, tables, and order dispatch orchestration
          </p>
        </div>
      </div>

      {/* Right: Actions, Health Indicator, Role Switcher, Logout */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search Bar */}
        <div className="relative hidden xl:block w-48">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search... (Ctrl+K)"
            className="w-full bg-[#14161f] border border-[#242735] text-xs text-white placeholder-neutral-500 rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-[#ff6200] transition"
          />
        </div>

        {/* Live Service Clock */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#14161f] border border-[#232634] text-xs text-neutral-300 font-mono">
          <Clock className="w-3.5 h-3.5 text-[#ff6200]" />
          <span>{currentTime || '20:30:00'}</span>
        </div>

        {/* Working Backend Express Health Check Indicator */}
        <SystemHealthIndicator healthState={healthState} />

        {/* Quick Action: New Order */}
        <button
          onClick={onOpenQuickOrder}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-white text-xs font-semibold shadow-glow-orange-sm transition active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">New Order</span>
        </button>

        {/* Role Switcher Popover for Testing */}
        <div className="relative">
          <button
            onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold transition ${
              user ? roleBadgeColors[user.role] : 'bg-[#161821] text-white border-[#272a38]'
            }`}
            title="Switch demo role to test RBAC authorization"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{user?.role || 'ROLE'}</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {showRoleSwitcher && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#14161f] border border-[#282b3a] p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95">
              <div className="px-2 py-1.5 border-b border-[#222533] mb-1">
                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Switch Active Role (RBAC)
                </span>
                <span className="text-[11px] text-white font-semibold">
                  {user?.staff ? `${user.staff.firstName} (${user.role})` : user?.username}
                </span>
              </div>

              <div className="space-y-1">
                {ROLES_LIST.map((item) => (
                  <button
                    key={item.role}
                    onClick={() => {
                      switchDemoRole(item.role);
                      setShowRoleSwitcher(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                      user?.role === item.role
                        ? 'bg-[#ff6200] text-white font-bold'
                        : 'text-neutral-300 hover:bg-[#1f222e] hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] text-neutral-400 opacity-80">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <button
          className="relative p-2 rounded-xl bg-[#14161f] border border-[#232635] text-neutral-400 hover:text-white hover:border-[#ff6200]/30 transition"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ff6200] ring-2 ring-[#0c0d11]" />
        </button>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="p-2 rounded-xl bg-[#1a1414] hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/25 transition"
          title="Sign Out of Restaurant Terminal"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
