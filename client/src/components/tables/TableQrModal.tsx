import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, ExternalLink, Copy, Check, Printer, Smartphone, UtensilsCrossed } from 'lucide-react';
import { RestaurantTable } from '../../types/table';

interface TableQrModalProps {
  isOpen: boolean;
  table: RestaurantTable | null;
  onClose: () => void;
  onOpenCustomerView?: (tableId: string) => void;
}

export const TableQrModal: React.FC<TableQrModalProps> = ({
  isOpen,
  table,
  onClose,
  onOpenCustomerView,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !table) return null;

  // Build the live customer ordering URL
  const origin = window.location.origin;
  const menuUrl = `${origin}/menu/${table.id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(menuUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenLink = () => {
    if (onOpenCustomerView) {
      onOpenCustomerView(table.id);
      onClose();
    } else {
      window.open(menuUrl, '_blank');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#12141c] border border-[#232737] w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1e212f]">
          <div className="flex items-center gap-2.5 text-[#ff6200]">
            <Smartphone className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">Table QR Code & Digital Menu</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#1a1d29] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Tent Mockup */}
        <div className="my-5 flex flex-col items-center">
          <div className="p-6 rounded-2xl bg-white text-black shadow-2xl flex flex-col items-center text-center w-64 border-2 border-neutral-200">
            <div className="flex items-center gap-1.5 text-[#ff6200] font-black tracking-tight text-xs uppercase mb-1">
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>Aura Grand Bistro</span>
            </div>
            <p className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider mb-3">
              Scan to Order • Touchless Dining
            </p>

            {/* QR Code Container */}
            <div className="p-2 bg-white rounded-xl shadow-inner border border-neutral-100">
              <QRCodeSVG
                value={menuUrl}
                size={168}
                level="H"
                fgColor="#07080a"
                bgColor="#ffffff"
              />
            </div>

            {/* Table Number Pill */}
            <div className="mt-3 px-3 py-1 rounded-full bg-[#07080a] text-white text-xs font-mono font-bold flex items-center gap-1.5">
              <span>Table #{table.tableNumber}</span>
              <span className="text-neutral-400 font-normal text-[10px]">• {table.section}</span>
            </div>

            <p className="text-[9px] text-neutral-500 mt-2 font-medium">
              Point your smartphone camera to browse menu & place your order.
            </p>
          </div>
        </div>

        {/* Direct Link Input Box */}
        <div className="space-y-2">
          <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
            Customer Ordering URL
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={menuUrl}
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#0c0d12] border border-[#232737] text-neutral-300 font-mono select-all focus:outline-none"
            />
            <button
              onClick={handleCopyLink}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#1a1d29] hover:bg-[#252a3a] border border-[#282d3e] text-white transition flex items-center gap-1.5 shrink-0"
              title="Copy URL to Clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-5 mt-5 border-t border-[#1e212f]">
          <button
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#161822] hover:bg-[#1e2230] border border-[#252a3b] text-neutral-300 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Standee</span>
          </button>

          <button
            onClick={handleOpenLink}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#ff6200] hover:bg-[#e05600] text-white transition shadow-glow-orange"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Mobile Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
