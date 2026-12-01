import React from 'react';
import { Sparkles, ArrowLeft, Calendar, ShieldCheck } from 'lucide-react';
import { NavigationKey } from '../../types/restaurant';

interface ComingSoonModalProps {
  moduleKey: NavigationKey;
  onBackToDashboard: () => void;
}

const moduleDetails: Record<NavigationKey, { title: string; subtitle: string; release: string; features: string[] }> = {
  dashboard: {
    title: 'Dashboard Overview',
    subtitle: 'Current Active Release v1.0',
    release: 'Live in v1.0',
    features: ['Real-time KPIs', 'Sales Trends', 'Live Table Occupancy', 'Recent Orders Feed'],
  },
  'live-orders': {
    title: 'Live Orders & Billing Engine',
    subtitle: 'High-throughput restaurant POS order management & bill settlement',
    release: 'Version 2.0 (Scheduled Q1)',
    features: [
      'Split bill & table transfer capabilities',
      'Instant Kitchen Order Ticket (KOT) generation',
      'Credit card, cash, & digital wallet checkout',
      'Real-time order modifier management',
    ],
  },
  'table-layout': {
    title: 'Interactive 3D Floor & Table Layout',
    subtitle: 'Visual drag-and-drop table grid with reservations and section assignments',
    release: 'Version 2.0 (Scheduled Q1)',
    features: [
      'Custom floor builder (Indoor, Patio, VIP lounge, Bar)',
      'Real-time guest timer & turn-around warnings',
      'Hostess walk-in queue management',
      'Automated waitlist SMS alerts',
    ],
  },
  'kitchen-kds': {
    title: 'Kitchen Display System (KDS)',
    subtitle: 'Touchscreen-ready digital kitchen pipeline for head chefs and prep stations',
    release: 'Version 2.1 (Scheduled Q2)',
    features: [
      'Color-coded prep time SLA alerts',
      'Station-specific routing (Grill, Fry, Bar, Pastry)',
      'One-tap "Bump" and item completion',
      'Ingredient allergen warnings in high contrast',
    ],
  },
  billing: {
    title: 'Restaurant Billing & Payment Management',
    subtitle: 'Tax invoices, cash/UPI settlement, split checks, and GST calculations',
    release: 'Live in v8.0',
    features: [
      'Configurable GST (5% CGST/SGST) & Discounts',
      'Split bill across multiple diners',
      'Cash and Simulated UPI settlement',
      'Thermal 80mm & A4 tax invoices with print/download',
    ],
  },
  'menu-catalog': {
    title: 'Digital Menu & Recipe Pricing Engine',
    subtitle: 'Category curation, dynamic pricing, and combo recipe controls',
    release: 'Version 2.2',
    features: [
      '86-item quick stockout toggle',
      'Happy hour automated price shifts',
      'Nutritional facts and allergen matrices',
      'QR Code contactless dining menus',
    ],
  },
  inventory: {
    title: 'Inventory & Recipe Cost Tracking',
    subtitle: 'Automated stock depletion, purchase orders, and supplier management',
    release: 'Version 2.3',
    features: [
      'Per-dish ingredient cost breakdowns',
      'Low stock threshold automated alerts',
      'Vendor purchase order generation',
      'Waste & spoilage tracking analytics',
    ],
  },
  analytics: {
    title: 'Deep Intelligence & Financial Reports',
    subtitle: 'End-of-day reconciliation, food-cost ratio, and server performance',
    release: 'Version 2.4',
    features: [
      'Server sales commissions & tip pooling',
      'Food-cost vs Beverage margin metrics',
      'Peak rush heatmaps and capacity forecasts',
      'Export to CSV, PDF & accounting software',
    ],
  },
  'staff-management': {
    title: 'Staff Roster & Role-Based Access Control',
    subtitle: 'Shift scheduling, time clock in/out, and server permission tiers',
    release: 'Version 2.5',
    features: [
      'Biometric / PIN clock-in integration',
      'Floor manager override permissions',
      'Automated shift reminders',
      'Labor cost vs revenue real-time ratio',
    ],
  },
  settings: {
    title: 'System Settings & Integration Hub',
    subtitle: 'Tax rates, thermal printer configurations, and hardware peripherals',
    release: 'Version 2.0',
    features: [
      'ESC/POS Thermal printer USB & LAN pairing',
      'Multi-currency and local VAT / GST tax configuration',
      'Stripe Terminal and EFTPOS payment gateway sync',
      'Cloud automatic database backups',
    ],
  },
};

export const ComingSoonModal: React.FC<ComingSoonModalProps> = ({ moduleKey, onBackToDashboard }) => {
  const info = moduleDetails[moduleKey] || {
    title: 'Module in Roadmap',
    subtitle: 'This enterprise feature is planned for subsequent releases.',
    release: 'Version 2.0',
    features: ['Advanced capabilities under engineering review'],
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 max-w-3xl mx-auto text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#ff620018] border border-[#ff620040] flex items-center justify-center text-[#ff6200] mb-6 shadow-glow-orange">
        <Sparkles className="w-8 h-8" />
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#181a22] border border-[#292c38] text-xs font-mono text-[#ff8533] mb-4">
        <Calendar className="w-3.5 h-3.5" />
        {info.release}
      </div>

      <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
        {info.title}
      </h1>

      <p className="mt-3 text-base text-neutral-400 max-w-xl">
        {info.subtitle}
      </p>

      {/* Feature Preview Cards */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
        {info.features.map((feature, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-[#14161f] border border-[#242733] flex items-start gap-3 hover:border-[#ff6200]/30 transition"
          >
            <ShieldCheck className="w-5 h-5 text-[#ff6200] shrink-0 mt-0.5" />
            <span className="text-xs text-neutral-200 font-medium">{feature}</span>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-white font-semibold text-sm transition shadow-glow-orange-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Dashboard Overview
        </button>

        <span className="text-xs text-neutral-500">
          Version 1 Foundation Active • Architecture Ready for v2 Extension
        </span>
      </div>
    </div>
  );
};
