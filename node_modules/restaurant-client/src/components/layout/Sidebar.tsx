import React from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  SquareDashedBottomCode,
  Flame,
  ChefHat,
  Receipt,
  BookOpen,
  Boxes,
  Users,
  LineChart,
  Settings,
  ChevronRight,
  Sparkles,
  X,
  Lock,
} from 'lucide-react';
import { NavigationKey } from '../../types/restaurant';
import { useAuth } from '../../context/AuthContext';
import { canAccessModule } from '../../utils/permissions';

interface SidebarProps {
  currentKey: NavigationKey;
  onSelectKey: (key: NavigationKey) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavItemDef {
  key: NavigationKey;
  label: string;
  icon: React.ElementType;
  badge?: string;
  badgeVariant?: 'orange' | 'neutral' | 'live';
  isV1?: boolean;
}

interface NavSectionDef {
  title: string;
  items: NavItemDef[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentKey,
  onSelectKey,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { user } = useAuth();
  const currentRole = user?.role || 'ADMIN';

  const sections: NavSectionDef[] = [
    {
      title: 'OVERVIEW',
      items: [
        {
          key: 'dashboard',
          label: 'Dashboard',
          icon: LayoutDashboard,
          badge: 'v1.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
      ],
    },
    {
      title: 'OPERATIONS',
      items: [
        {
          key: 'live-orders',
          label: 'Waiter Station & Orders',
          icon: UtensilsCrossed,
          badge: 'v7.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
        {
          key: 'table-layout',
          label: 'Table Management',
          icon: SquareDashedBottomCode,
          badge: 'v3.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
        {
          key: 'kitchen-kds',
          label: 'Kitchen Display (KDS)',
          icon: ChefHat,
          badge: 'v6.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
        {
          key: 'billing',
          label: 'Billing & POS Settlement',
          icon: Receipt,
          badge: 'v8.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
      ],
    },
    {
      title: 'MANAGEMENT',
      items: [
        {
          key: 'menu-catalog',
          label: 'Menu & Recipes',
          icon: BookOpen,
          badge: 'v4.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
        {
          key: 'inventory',
          label: 'Inventory & Stock',
          icon: Boxes,
          badge: 'v10.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
        {
          key: 'staff-management',
          label: 'Staff & Shifts',
          icon: Users,
          badge: 'v10.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
      ],
    },
    {
      title: 'INTELLIGENCE',
      items: [
        {
          key: 'analytics',
          label: 'Analytics & Reports',
          icon: LineChart,
          badge: 'v9.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
        {
          key: 'settings',
          label: 'Settings',
          icon: Settings,
          badge: 'v10.0 Live',
          badgeVariant: 'live',
          isV1: true,
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0c0d11] border-r border-[#1e2029] flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-[#1c1e27]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff6200] to-[#cc4e00] flex items-center justify-center text-white shadow-glow-orange-sm">
              <Flame className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-wider text-white">AURA</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#ff620025] text-[#ff771f] font-semibold border border-[#ff620045]">
                  OS v2
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 font-medium tracking-tight">Smart Restaurant System</p>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-[#1a1c24]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Branch / Location Picker */}
        <div className="px-4 py-3 mx-4 my-3 rounded-xl bg-[#13151c] border border-[#21242f] flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <div className="truncate">
              <p className="text-xs font-semibold text-neutral-200 truncate">Downtown Flagship</p>
              <p className="text-[10px] text-neutral-400 truncate">Floor 1 • Main Dining</p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-[#ff8533] bg-[#ff620018] px-2 py-0.5 rounded border border-[#ff620030]">
            ACTIVE
          </span>
        </div>

        {/* Navigation Sections with Role Protection Badges */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-6">
          {sections.map((section, sIdx) => (
            <div key={sIdx}>
              <div className="px-3 mb-2 text-[10px] font-bold tracking-wider text-neutral-500 font-mono">
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentKey === item.key;
                  const isAccessible = canAccessModule(currentRole, item.key);

                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        onSelectKey(item.key);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                        isActive
                          ? 'bg-gradient-to-r from-[#ff6200] to-[#e05600] text-white shadow-glow-orange-sm font-semibold'
                          : isAccessible
                          ? 'text-neutral-400 hover:text-neutral-100 hover:bg-[#161821]'
                          : 'text-neutral-500 hover:text-neutral-300 hover:bg-[#13151c] opacity-75'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`w-4 h-4 transition-colors ${
                            isActive
                              ? 'text-white'
                              : isAccessible
                              ? 'text-neutral-400 group-hover:text-[#ff771f]'
                              : 'text-neutral-500'
                          }`}
                        />
                        <span>{item.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {!isAccessible ? (
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono flex items-center gap-1"
                            title="Restricted for your role"
                          >
                            <Lock className="w-2.5 h-2.5" />
                            Locked
                          </span>
                        ) : item.badge ? (
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-mono transition-colors ${
                              isActive
                                ? 'bg-black/30 text-white'
                                : item.badgeVariant === 'live'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'bg-[#1e202b] text-neutral-400 border border-[#2b2e3b]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        ) : null}

                        {!isActive && isAccessible && (
                          <ChevronRight className="w-3 h-3 text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer / User Profile & Role Info */}
        <div className="p-4 border-t border-[#1c1e27] bg-[#090a0d]/50 space-y-3">
          <div className="p-3 rounded-xl bg-[#14161f] border border-[#232633] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#202330] flex items-center justify-center text-[#ff771f] font-bold text-xs border border-[#2d3040]">
                {user?.staff
                  ? `${user.staff.firstName[0]}${user.staff.lastName[0]}`
                  : user?.username?.slice(0, 2).toUpperCase() || 'AU'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate">
                  {user?.staff ? `${user.staff.firstName} ${user.staff.lastName}` : user?.username}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#ff8533] font-mono font-semibold">
                    {user?.role}
                  </span>
                  {user?.staff?.employeeId && (
                    <span className="text-[10px] text-neutral-500 font-mono">
                      • {user.staff.employeeId}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-[#ff6200]" />
          </div>

          <div className="flex items-center justify-between text-[11px] text-neutral-500 px-1 font-mono">
            <span>SQLite + JWT</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Authenticated
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
