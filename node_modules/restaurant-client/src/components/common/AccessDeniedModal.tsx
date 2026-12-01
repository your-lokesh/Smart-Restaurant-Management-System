import React from 'react';
import { ShieldAlert, ArrowLeft, Lock, UserCheck } from 'lucide-react';
import { NavigationKey } from '../../types/restaurant';
import { RoleName } from '../../types/auth';
import { ROLE_PERMISSIONS } from '../../utils/permissions';
import { useAuth } from '../../context/AuthContext';

interface AccessDeniedModalProps {
  moduleKey: NavigationKey;
  onBackToDashboard: () => void;
}

export const AccessDeniedModal: React.FC<AccessDeniedModalProps> = ({
  moduleKey,
  onBackToDashboard,
}) => {
  const { user, switchDemoRole } = useAuth();
  const config = ROLE_PERMISSIONS[moduleKey];

  const currentRole = user?.role || 'WAITER';
  const allowedRoles = config?.allowedRoles || ['ADMIN'];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 max-w-2xl mx-auto text-center">
      {/* Alert Emblem */}
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-6 shadow-2xl">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-xs font-mono text-rose-300 mb-4">
        <Lock className="w-3.5 h-3.5" />
        403 FORBIDDEN • RBAC ENFORCED
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
        Access Restricted for {user?.roleDisplayName || currentRole}
      </h1>

      <p className="mt-3 text-sm text-neutral-400 max-w-lg">
        {config?.restrictionReason || 'Your staff account lacks sufficient permissions to access this module.'}
      </p>

      {/* Access Matrix Details */}
      <div className="mt-6 w-full p-4 rounded-xl bg-[#14161f] border border-[#262938] text-xs text-left space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#212431]">
          <span className="text-neutral-400">Current Active Role:</span>
          <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#1e212d] text-[#ff8533] border border-[#ff6200]/30">
            {currentRole}
          </span>
        </div>
        <div className="flex items-center justify-between pb-2 border-b border-[#212431]">
          <span className="text-neutral-400">Roles Authorized for this Module:</span>
          <div className="flex gap-1.5">
            {allowedRoles.map((r: RoleName) => (
              <span
                key={r}
                className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/25"
              >
                {r}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-neutral-400">Module Scope:</span>
          <span className="text-neutral-200">{config?.description}</span>
        </div>
      </div>

      {/* Quick Test Switcher for Testing */}
      <div className="mt-6 p-4 rounded-xl bg-[#12141c] border border-[#1f222e] w-full text-xs">
        <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block mb-2">
          Demo Testing Shortcut: Switch to an Authorized Role
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {allowedRoles.map((roleToSwitch: RoleName) => (
            <button
              key={roleToSwitch}
              onClick={() => switchDemoRole(roleToSwitch)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a1d27] hover:bg-[#ff6200] text-neutral-200 hover:text-white font-mono text-xs border border-[#2b2f40] transition"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Switch to {roleToSwitch}
            </button>
          ))}
        </div>
      </div>

      {/* Return Action */}
      <div className="mt-8">
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-white font-semibold text-xs transition shadow-glow-orange-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Allowed Dashboard
        </button>
      </div>
    </div>
  );
};
