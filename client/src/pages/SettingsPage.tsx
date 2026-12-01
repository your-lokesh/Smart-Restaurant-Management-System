import React, { useState, useEffect, useCallback } from 'react';
import {
  Settings,
  Building,
  Receipt,
  Clock,
  ShieldCheck,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Percent,
} from 'lucide-react';
import { RestaurantSettingsData, fetchSettings, updateSettingsApi } from '../api/settings';
import { useAuth } from '../context/AuthContext';

export const SettingsPage: React.FC = () => {
  const { token, user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [settings, setSettings] = useState<RestaurantSettingsData | null>(null);
  const [formData, setFormData] = useState<Partial<RestaurantSettingsData>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchSettings(token);
      setSettings(data);
      setFormData(data);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load restaurant settings.');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleInputChange = (field: keyof RestaurantSettingsData, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setIsSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      const updated = await updateSettingsApi(formData, token);
      setSettings(updated);
      setFormData(updated);
      setSuccessMessage('Restaurant settings updated successfully.');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono tracking-widest text-[#ff6200] uppercase font-bold px-2 py-0.5 rounded bg-[#ff6200]/10 border border-[#ff6200]/30">
              System Configuration
            </span>
            <span className="text-xs font-mono text-neutral-400">• Version 10.0</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-[#ff6200]" /> Restaurant Settings & Fiscal Policy
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Brand profile, GST taxation rates, service charges, receipt footers, and statutory licenses
          </p>
        </div>

        <button
          onClick={loadSettings}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-[#141620] border border-[#262939] text-xs font-semibold text-neutral-200 hover:text-white hover:border-[#ff6200]/50 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
          <span>Reload</span>
        </button>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-xs text-rose-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {isLoading ? (
        <div className="p-12 text-center text-xs text-neutral-500">Loading configuration...</div>
      ) : settings && (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Business Identity */}
          <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-4 shadow-card-dark">
            <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-[#1b1e2a] pb-3">
              <Building className="w-4 h-4 text-[#ff6200]" /> Brand Identity & Location
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">Restaurant Name</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.restaurantName || ''}
                  onChange={(e) => handleInputChange('restaurantName', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">Tagline</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.tagline || ''}
                  onChange={(e) => handleInputChange('tagline', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">Branch Name</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.branchName || ''}
                  onChange={(e) => handleInputChange('branchName', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">Contact Phone</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.phone || ''}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-mono text-neutral-300 block mb-1">Premises Address</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.address || ''}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Taxation & POS Billing Calculations */}
          <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-4 shadow-card-dark">
            <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-[#1b1e2a] pb-3">
              <Receipt className="w-4 h-4 text-emerald-400" /> Fiscal Policy & Tax Calculations (INR ₹)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1 flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5 text-emerald-400" /> GST Rate (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  disabled={!isAdmin}
                  value={formData.taxRate !== undefined ? formData.taxRate : 5.0}
                  onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
                <span className="text-[10px] text-neutral-500 mt-1 block">Split 50% CGST + 50% SGST</span>
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1 flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5 text-sky-400" /> Service Charge (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  disabled={!isAdmin}
                  value={formData.serviceChargeRate !== undefined ? formData.serviceChargeRate : 5.0}
                  onChange={(e) => handleInputChange('serviceChargeRate', parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
                <span className="text-[10px] text-neutral-500 mt-1 block">Optional hospitality gratuity</span>
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">Currency Code & Symbol</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    disabled
                    value={formData.currency || 'INR'}
                    className="px-3.5 py-2 rounded-xl bg-[#141620]/60 border border-[#242738] text-xs text-neutral-400"
                  />
                  <input
                    type="text"
                    disabled
                    value={formData.currencySymbol || '₹'}
                    className="px-3.5 py-2 rounded-xl bg-[#141620]/60 border border-[#242738] text-xs text-neutral-400 text-center font-bold font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#141620] border border-[#242738] cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isAdmin}
                  checked={formData.enableServiceCharge || false}
                  onChange={(e) => handleInputChange('enableServiceCharge', e.target.checked)}
                  className="w-4 h-4 rounded text-[#ff6200] focus:ring-[#ff6200]"
                />
                <div>
                  <span className="text-xs font-semibold text-white block">Enable Default Service Charge</span>
                  <span className="text-[10px] text-neutral-400">Apply service charge on unbilled orders</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#141620] border border-[#242738] cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isAdmin}
                  checked={formData.enableRounding !== false}
                  onChange={(e) => handleInputChange('enableRounding', e.target.checked)}
                  className="w-4 h-4 rounded text-[#ff6200] focus:ring-[#ff6200]"
                />
                <div>
                  <span className="text-xs font-semibold text-white block">Mathematical Rupee Rounding</span>
                  <span className="text-[10px] text-neutral-400">Round final payable check to whole rupee</span>
                </div>
              </label>
            </div>
          </div>

          {/* Section 3: Statutory & Receipt Content */}
          <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-4 shadow-card-dark">
            <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-[#1b1e2a] pb-3">
              <ShieldCheck className="w-4 h-4 text-purple-400" /> Regulatory Compliance & Receipt Layout
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">GSTIN Number</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.gstNumber || ''}
                  onChange={(e) => handleInputChange('gstNumber', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white font-mono focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">FSSAI Food License</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.fssaiLicense || ''}
                  onChange={(e) => handleInputChange('fssaiLicense', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white font-mono focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" /> Operating Hours
                </label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.openingHours || ''}
                  onChange={(e) => handleInputChange('openingHours', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-xs font-mono text-neutral-300 block mb-1">Thermal Receipt Footer</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={formData.receiptFooter || ''}
                  onChange={(e) => handleInputChange('receiptFooter', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141620] border border-[#242738] text-xs text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>
            </div>
          </div>

          {/* Action Footer */}
          {isAdmin ? (
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-3 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-black font-bold text-xs uppercase font-mono tracking-wider transition shadow-glow-orange flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving Configurations...' : 'Save All Settings'}</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-neutral-500 font-mono text-right">
              * Log in as an Administrator to modify settings.
            </p>
          )}
        </form>
      )}
    </div>
  );
};
