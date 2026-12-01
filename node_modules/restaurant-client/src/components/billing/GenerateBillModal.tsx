import React, { useState, useMemo } from 'react';
import {
  X,
  Receipt,
  AlertCircle,
} from 'lucide-react';
import { BillableOrderDTO, DiscountType, GenerateBillPayload } from '../../types/billing';
import { generateBillApi } from '../../api/billing';
import { useAuth } from '../../context/AuthContext';

interface GenerateBillModalProps {
  order: BillableOrderDTO | null;
  isOpen: boolean;
  onClose: () => void;
  onBillGenerated: () => void;
}

export const GenerateBillModal: React.FC<GenerateBillModalProps> = ({
  order,
  isOpen,
  onClose,
  onBillGenerated,
}) => {
  const { token } = useAuth();

  const [discountType, setDiscountType] = useState<DiscountType>('NONE');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [discountReason, setDiscountReason] = useState<string>('');
  const [enableServiceCharge, setEnableServiceCharge] = useState<boolean>(false);
  const [serviceChargeRate, setServiceChargeRate] = useState<number>(5.0);
  const [enableRounding, setEnableRounding] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Live client-side preview of authoritative calculations
  const preview = useMemo(() => {
    if (!order) return null;
    const subtotal = order.subtotal;

    let discountAmount = 0;
    if (discountType === 'PERCENTAGE') {
      discountAmount = Math.round(((subtotal * Math.min(100, Math.max(0, discountValue))) / 100) * 100) / 100;
    } else if (discountType === 'FLAT') {
      discountAmount = Math.min(subtotal, Math.max(0, discountValue));
    }

    const taxableAmount = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
    const cgst = Math.round(((taxableAmount * 2.5) / 100) * 100) / 100;
    const sgst = Math.round(((taxableAmount * 2.5) / 100) * 100) / 100;
    const totalGst = Math.round((cgst + sgst) * 100) / 100;

    const serviceChargeAmount = enableServiceCharge
      ? Math.round(((subtotal * serviceChargeRate) / 100) * 100) / 100
      : 0;

    const rawTotal = taxableAmount + totalGst + serviceChargeAmount;
    const rounding = enableRounding ? Math.round((Math.round(rawTotal) - rawTotal) * 100) / 100 : 0;
    const finalAmount = Math.round((rawTotal + rounding) * 100) / 100;

    return {
      subtotal,
      discountAmount,
      taxableAmount,
      cgst,
      sgst,
      totalGst,
      serviceChargeAmount,
      rounding,
      finalAmount,
    };
  }, [order, discountType, discountValue, enableServiceCharge, serviceChargeRate, enableRounding]);

  if (!isOpen || !order || !preview) return null;

  const handleGenerate = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload: GenerateBillPayload = {
        orderId: order.id,
        discountType,
        discountValue: discountType !== 'NONE' ? discountValue : undefined,
        discountReason: discountReason.trim() ? discountReason.trim() : undefined,
        enableServiceCharge,
        serviceChargeRate: enableServiceCharge ? serviceChargeRate : undefined,
        enableRounding,
      };

      await generateBillApi(payload, token);
      onBillGenerated();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate invoice.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0c0d12] border border-[#262833] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f212b] bg-[#11131a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ff6200]/15 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200]">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white tracking-wide">Generate Tax Invoice</h3>
              <p className="text-xs text-neutral-400">
                Table #{order.tableNumber} ({order.section}) • Order #{order.orderNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Subtotal Banner */}
          <div className="p-4 rounded-xl bg-[#151720] border border-[#232634] flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono text-neutral-400 uppercase">Food Items Subtotal</span>
              <p className="text-xs text-neutral-300 mt-0.5">{order.itemsCount} dishes ordered</p>
            </div>
            <div className="text-right">
              <span className="text-lg font-mono font-bold text-white">₹{order.subtotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Discount Configuration */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
              Discounts & Concessions
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {(['NONE', 'PERCENTAGE', 'FLAT'] as DiscountType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setDiscountType(type);
                    if (type === 'NONE') setDiscountValue(0);
                  }}
                  className={`py-2 px-3 rounded-xl border text-center font-medium transition-all ${
                    discountType === type
                      ? 'bg-[#ff6200]/15 border-[#ff6200] text-[#ff771f]'
                      : 'bg-[#151720] border-[#232634] text-neutral-400 hover:text-white'
                  }`}
                >
                  {type === 'NONE' ? 'No Discount' : type === 'PERCENTAGE' ? '% Percentage' : '₹ Flat Amount'}
                </button>
              ))}
            </div>

            {discountType !== 'NONE' && (
              <div className="space-y-2 pt-1 animate-in fade-in duration-150">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-neutral-400 block mb-1">
                      {discountType === 'PERCENTAGE' ? 'Discount Percentage (%)' : 'Flat Discount (₹)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={discountType === 'PERCENTAGE' ? '100' : order.subtotal.toString()}
                      value={discountValue || ''}
                      onChange={(e) => setDiscountValue(Math.max(0, Number(e.target.value)))}
                      className="w-full bg-[#11131a] border border-[#2b2e3e] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff6200]"
                      placeholder={discountType === 'PERCENTAGE' ? 'e.g. 10' : 'e.g. 150'}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-neutral-400 block mb-1">Authorization / Reason</label>
                    <input
                      type="text"
                      value={discountReason}
                      onChange={(e) => setDiscountReason(e.target.value)}
                      className="w-full bg-[#11131a] border border-[#2b2e3e] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff6200]"
                      placeholder="e.g. HAPPY_HOUR, VIP, COUPON10"
                    />
                  </div>
                </div>

                {/* Preset quick discount buttons */}
                {discountType === 'PERCENTAGE' && (
                  <div className="flex gap-2 pt-1">
                    {[5, 10, 15, 20].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setDiscountValue(pct)}
                        className={`text-[10px] font-mono px-2 py-1 rounded-lg border ${
                          discountValue === pct
                            ? 'bg-[#ff6200] text-white border-[#ff6200]'
                            : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                        }`}
                      >
                        {pct}% OFF
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Service Charge & Rounding Options */}
          <div className="space-y-3 pt-2 border-t border-[#1f212b]">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
              Taxes & Charges
            </label>

            {/* Service Charge Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#151720] border border-[#232634]">
              <div>
                <span className="text-xs font-medium text-white block">Hospitality Service Charge</span>
                <span className="text-[10px] text-neutral-400">Optional server gratuity calculation</span>
              </div>
              <div className="flex items-center gap-3">
                {enableServiceCharge && (
                  <div className="flex items-center gap-1 text-xs">
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={serviceChargeRate}
                      onChange={(e) => setServiceChargeRate(Number(e.target.value))}
                      className="w-14 bg-[#11131a] border border-[#2b2e3e] rounded-lg px-2 py-1 text-xs text-center text-white font-mono"
                    />
                    <span className="text-neutral-400">%</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setEnableServiceCharge(!enableServiceCharge)}
                  className={`w-10 h-6 rounded-full transition-colors relative flex items-center px-1 ${
                    enableServiceCharge ? 'bg-[#ff6200]' : 'bg-neutral-800 border border-neutral-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      enableServiceCharge ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Rounding Checkbox */}
            <label className="flex items-center gap-2.5 text-xs text-neutral-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={enableRounding}
                onChange={(e) => setEnableRounding(e.target.checked)}
                className="w-4 h-4 rounded text-[#ff6200] bg-neutral-900 border-neutral-700 focus:ring-0"
              />
              <span>Round final payable amount to nearest whole rupee (₹)</span>
            </label>
          </div>

          {/* Financial Preview Summary Box */}
          <div className="p-4 rounded-xl bg-[#11131a] border border-[#242735] space-y-2 text-xs">
            <div className="flex justify-between text-neutral-400">
              <span>Food Subtotal:</span>
              <span className="font-mono text-white">₹{preview.subtotal.toFixed(2)}</span>
            </div>
            {preview.discountAmount > 0 && (
              <div className="flex justify-between text-rose-400">
                <span>Discount Applied:</span>
                <span className="font-mono font-medium">-₹{preview.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-400">
              <span>Taxable Value:</span>
              <span className="font-mono text-white">₹{preview.taxableAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-neutral-400 text-[11px]">
              <span>CGST (2.5%):</span>
              <span className="font-mono">₹{preview.cgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-neutral-400 text-[11px]">
              <span>SGST (2.5%):</span>
              <span className="font-mono">₹{preview.sgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-neutral-300">
              <span>Total GST (5%):</span>
              <span className="font-mono font-medium">₹{preview.totalGst.toFixed(2)}</span>
            </div>
            {preview.serviceChargeAmount > 0 && (
              <div className="flex justify-between text-neutral-300">
                <span>Service Charge ({serviceChargeRate}%):</span>
                <span className="font-mono">₹{preview.serviceChargeAmount.toFixed(2)}</span>
              </div>
            )}
            {preview.rounding !== 0 && (
              <div className="flex justify-between text-neutral-400 text-[11px]">
                <span>Rounding Adjustment:</span>
                <span className="font-mono">{preview.rounding > 0 ? '+' : ''}₹{preview.rounding.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-[#232634] text-base font-bold text-white">
              <span>Final Payable Total:</span>
              <span className="font-mono text-[#ff6200]">₹{preview.finalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#1f212b] bg-[#11131a]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-neutral-700 text-neutral-300 hover:bg-neutral-800 transition-colors text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#ff6200] to-[#e05600] text-white font-semibold hover:from-[#ff771f] hover:to-[#eb610a] transition-all shadow-glow-orange flex items-center gap-2 text-xs disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Generating Invoice...</span>
            ) : (
              <>
                <Receipt className="w-4 h-4" /> Generate Invoice (₹{preview.finalAmount.toFixed(2)})
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
