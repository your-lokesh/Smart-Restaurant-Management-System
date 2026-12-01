import React, { useState } from 'react';
import {
  Flame,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RoleName } from '../types/auth';

const DEMO_PRESETS: {
  role: RoleName;
  label: string;
  email: string;
  pass: string;
  badge: string;
  description: string;
}[] = [
  {
    role: 'ADMIN',
    label: 'Admin (Chef Marco)',
    email: 'admin@restaurant.com',
    pass: 'Admin@123',
    badge: 'Full Access',
    description: 'System-wide authority, all modules, and security config',
  },
  {
    role: 'MANAGER',
    label: 'Manager (Sarah J.)',
    email: 'manager@restaurant.com',
    pass: 'Manager@123',
    badge: 'Operations',
    description: 'Table flow, staff schedule, inventory, and reports',
  },
  {
    role: 'WAITER',
    label: 'Waiter (Liam V.)',
    email: 'waiter@restaurant.com',
    pass: 'Waiter@123',
    badge: 'Floor Service',
    description: 'Table seating assignments, live order taking & dispatch',
  },
  {
    role: 'KITCHEN',
    label: 'Kitchen (Chef Carlos)',
    email: 'kitchen@restaurant.com',
    pass: 'Kitchen@123',
    badge: 'KDS & Prep',
    description: 'Kitchen Display System, recipe catalog & line timing',
  },
  {
    role: 'CASHIER',
    label: 'Cashier (Emily W.)',
    email: 'cashier@restaurant.com',
    pass: 'Cashier@123',
    badge: 'POS Checkout',
    description: 'Bill settlement, takeaway payments & customer receipts',
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [emailOrUsername, setEmailOrUsername] = useState('admin@restaurant.com');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await login(emailOrUsername, password);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Invalid login credentials. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectPreset = async (preset: (typeof DEMO_PRESETS)[0]) => {
    setEmailOrUsername(preset.email);
    setPassword(preset.pass);
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await login(preset.email, preset.pass);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080a] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#ff6200]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#cc4e00]/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Login Card */}
      <div className="w-full max-w-md z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff6200] to-[#cc4e00] text-white shadow-glow-orange mb-4">
            <Flame className="w-7 h-7 fill-white" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-wider text-white">AURA</h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#ff620025] text-[#ff771f] font-semibold border border-[#ff620045]">
              RESTAURANT OS v2
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Enterprise Multi-Role Authentication & Access Control
          </p>
        </div>

        {/* Form Container */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#11131a] border border-[#212431] shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1c1f2b]">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#ff6200]" />
              Staff Authentication
            </h2>
            <span className="text-[10px] font-mono text-neutral-400">JWT + bcrypt</span>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email / Username */}
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Staff Email or Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder="admin@restaurant.com"
                  required
                  className="w-full bg-[#0a0c10] border border-[#232635] text-xs text-white placeholder-neutral-600 rounded-xl pl-10 pr-3 py-2.5 focus:outline-none focus:border-[#ff6200] transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-neutral-300">Password</label>
                <span className="text-[10px] text-neutral-500 font-mono">Demo: [Role]@123</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#0a0c10] border border-[#232635] text-xs text-white placeholder-neutral-600 rounded-xl pl-10 pr-10 py-2.5 focus:outline-none focus:border-[#ff6200] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#ff6200] to-[#e05600] hover:from-[#ff771f] hover:to-[#ff6200] text-white text-xs font-semibold shadow-glow-orange-sm transition disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Terminal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Role Auto-Login Selector */}
          <div className="mt-6 pt-5 border-t border-[#1c1f2b]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#ff6200]" />
                1-Click Role Switcher
              </span>
              <span className="text-[10px] text-neutral-500">Auto-authenticates</span>
            </div>

            <div className="space-y-1.5">
              {DEMO_PRESETS.map((preset) => (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className="w-full flex items-center justify-between p-2 rounded-xl bg-[#0a0c10] hover:bg-[#1a1d28] border border-[#1f222e] hover:border-[#ff6200]/40 transition text-left group"
                >
                  <div className="truncate pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium text-white group-hover:text-[#ff771f] transition">
                        {preset.label}
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-500 truncate">{preset.description}</p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161822] text-[#ff8533] border border-[#2b2f42] shrink-0">
                    {preset.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Security Footer Notice */}
        <div className="mt-6 text-center text-xs text-neutral-500 flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#ff6200]" />
          <span>SQLite Database with Prisma ORM • PBKDF2 / bcrypt salted</span>
        </div>
      </div>
    </div>
  );
};
