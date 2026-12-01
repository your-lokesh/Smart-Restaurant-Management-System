import React, { useState } from 'react';
import {
  X,
  Printer,
  Download,
  Receipt,
  FileText,
  CreditCard,
  Store,
} from 'lucide-react';
import { BillDTO } from '../../types/billing';

interface InvoiceViewModalProps {
  bill: BillDTO | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenPayment?: (bill: BillDTO) => void;
}

export const InvoiceViewModal: React.FC<InvoiceViewModalProps> = ({
  bill,
  isOpen,
  onClose,
  onOpenPayment,
}) => {
  const [viewMode, setViewMode] = useState<'thermal' | 'a4'>('thermal');

  if (!isOpen || !bill) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadTextInvoice = () => {
    // Generate text/markdown receipt format for download
    const content = `=====================================================
            ${bill.restaurantName.toUpperCase()}
          ${bill.restaurantAddress}
           GSTIN: ${bill.gstNumber} | FSSAI: ${bill.fssaiLicense}
                 Ph: ${bill.restaurantPhone}
=====================================================
TAX INVOICE: ${bill.invoiceNumber}
DATE/TIME:   ${new Date(bill.createdAt).toLocaleString('en-IN')}
ORDER NO:    #${bill.orderNumber}
TABLE:       #${bill.tableNumber} (${bill.section})
${bill.customerName ? `GUEST:       ${bill.customerName}\n` : ''}STATUS:      ${bill.status}
-----------------------------------------------------
ITEM                             QTY    PRICE    TOTAL
-----------------------------------------------------
${bill.items
  .map(
    (i) =>
      `${i.name.padEnd(30).slice(0, 30)} ${i.quantity.toString().padStart(3)}  ${i.price
        .toFixed(2)
        .padStart(7)}  ${i.total.toFixed(2).padStart(8)}`
  )
  .join('\n')}
-----------------------------------------------------
FOOD SUBTOTAL:                          INR ${bill.foodSubtotal.toFixed(2).padStart(9)}
${
  bill.discountAmount > 0
    ? `DISCOUNT (${bill.discountType}${
        bill.discountRate > 0 ? ` ${bill.discountRate}%` : ''
      }):              -INR ${bill.discountAmount.toFixed(2).padStart(9)}\n`
    : ''
}TAXABLE AMOUNT:                         INR ${bill.taxableAmount.toFixed(2).padStart(9)}
CGST (2.5%):                            INR ${bill.cgstAmount.toFixed(2).padStart(9)}
SGST (2.5%):                            INR ${bill.sgstAmount.toFixed(2).padStart(9)}
TOTAL GST (5.0%):                       INR ${bill.totalGst.toFixed(2).padStart(9)}
${
  bill.serviceChargeAmount > 0
    ? `SERVICE CHARGE (${bill.serviceChargeRate}%):                INR ${bill.serviceChargeAmount
        .toFixed(2)
        .padStart(9)}\n`
    : ''
}${
      bill.roundingAdjustment !== 0
        ? `ROUNDING:                               INR ${bill.roundingAdjustment.toFixed(2).padStart(9)}\n`
        : ''
    }=====================================================
NET PAYABLE TOTAL:                      INR ${bill.finalAmount.toFixed(2).padStart(9)}
PAID AMOUNT:                            INR ${bill.paidAmount.toFixed(2).padStart(9)}
BALANCE OUTSTANDING:                    INR ${bill.balanceAmount.toFixed(2).padStart(9)}
=====================================================
PAYMENT RECORDS:
${
  bill.payments.length > 0
    ? bill.payments
        .map(
          (p) =>
            `• ${p.paymentMethod} | INR ${p.amount.toFixed(2)} | Ref: ${p.transactionRef}${
              p.isSimulated ? ' [SIMULATED SANDBOX]' : ''
            }`
        )
        .join('\n')
    : '• No payments recorded yet (UNPAID)'
}
-----------------------------------------------------
${bill.receiptFooter}
=====================================================
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_${bill.invoiceNumber}_Table${bill.tableNumber}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const isPaid = bill.status === 'PAID';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] bg-[#0c0d12] border border-[#262833] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-neutral-200">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f212b] bg-[#11131a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ff6200]/15 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200]">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-white tracking-wide">{bill.invoiceNumber}</h3>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold border ${
                    isPaid
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : bill.status === 'PARTIALLY_PAID'
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                      : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                  }`}
                >
                  {bill.status}
                </span>
                {bill.isSplit && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                    Split ({bill.splitCount}x)
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400">
                Table #{bill.tableNumber} • Order #{bill.orderNumber} • {new Date(bill.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#171922] p-1 rounded-lg border border-[#2a2d3a] text-xs">
              <button
                onClick={() => setViewMode('thermal')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-colors ${
                  viewMode === 'thermal'
                    ? 'bg-[#ff6200] text-white font-medium shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Printer className="w-3.5 h-3.5" /> Thermal 80mm
              </button>
              <button
                onClick={() => setViewMode('a4')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-colors ${
                  viewMode === 'a4'
                    ? 'bg-[#ff6200] text-white font-medium shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Tax Invoice (A4)
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Printable Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {viewMode === 'thermal' ? (
            /* Thermal POS Receipt Layout (80mm width look & feel) */
            <div className="max-w-md mx-auto p-6 rounded-xl bg-white text-neutral-900 font-mono text-xs shadow-xl border border-neutral-300 print:shadow-none print:border-none print:m-0 print:p-2">
              {/* Restaurant Header */}
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-neutral-400">
                <div className="flex justify-center mb-1">
                  <Store className="w-6 h-6 text-neutral-800" />
                </div>
                <h4 className="font-bold text-base tracking-wider text-black">{bill.restaurantName.toUpperCase()}</h4>
                <p className="text-[11px] text-neutral-600">{bill.restaurantAddress}</p>
                <p className="text-[10px] text-neutral-600">Ph: {bill.restaurantPhone} | {bill.restaurantEmail}</p>
                <div className="pt-1 flex justify-center gap-2 text-[10px] text-neutral-700 font-semibold">
                  <span>GSTIN: {bill.gstNumber}</span>
                  <span>•</span>
                  <span>FSSAI: {bill.fssaiLicense}</span>
                </div>
              </div>

              {/* Invoice Meta */}
              <div className="py-2.5 border-b border-dashed border-neutral-400 text-[11px] space-y-0.5">
                <div className="flex justify-between font-bold">
                  <span>TAX INVOICE: {bill.invoiceNumber}</span>
                  <span className="uppercase text-neutral-700">[{bill.status}]</span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Date: {new Date(bill.createdAt).toLocaleDateString('en-IN')}</span>
                  <span>Time: {new Date(bill.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Table: #{bill.tableNumber} ({bill.section})</span>
                  <span>Order: #{bill.orderNumber}</span>
                </div>
                {bill.customerName && (
                  <div className="text-neutral-700">
                    <span>Guest: {bill.customerName}</span>
                  </div>
                )}
              </div>

              {/* Items Table */}
              <div className="py-2 border-b border-dashed border-neutral-400">
                <div className="flex justify-between font-bold pb-1 text-[11px] border-b border-neutral-300">
                  <span className="w-1/2">ITEM</span>
                  <span className="w-12 text-center">QTY</span>
                  <span className="w-16 text-right">RATE</span>
                  <span className="w-16 text-right">TOTAL</span>
                </div>
                <div className="divide-y divide-neutral-200">
                  {bill.items.map((item) => (
                    <div key={item.id} className="py-1 flex justify-between text-[11px]">
                      <div className="w-1/2 pr-1">
                        <span className="font-medium text-black">{item.name}</span>
                        {item.specialNotes && (
                          <span className="block text-[9px] text-neutral-500 italic">{item.specialNotes}</span>
                        )}
                      </div>
                      <span className="w-12 text-center text-neutral-700">{item.quantity}</span>
                      <span className="w-16 text-right text-neutral-700">₹{item.price.toFixed(2)}</span>
                      <span className="w-16 text-right font-medium text-black">₹{item.total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Calculations */}
              <div className="py-2.5 border-b border-dashed border-neutral-400 space-y-1 text-[11px]">
                <div className="flex justify-between text-neutral-800">
                  <span>Food Subtotal:</span>
                  <span className="font-semibold">₹{bill.foodSubtotal.toFixed(2)}</span>
                </div>
                {bill.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-700">
                    <span>
                      Discount ({bill.discountType}
                      {bill.discountRate > 0 ? ` ${bill.discountRate}%` : ''}
                      {bill.discountReason ? ` - ${bill.discountReason}` : ''}):
                    </span>
                    <span className="font-semibold">-₹{bill.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-800">
                  <span>Taxable Value:</span>
                  <span>₹{bill.taxableAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-700 text-[10px]">
                  <span>CGST (2.5%):</span>
                  <span>₹{bill.cgstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-700 text-[10px]">
                  <span>SGST (2.5%):</span>
                  <span>₹{bill.sgstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-800">
                  <span>Total GST (5.0%):</span>
                  <span className="font-medium">₹{bill.totalGst.toFixed(2)}</span>
                </div>
                {bill.serviceChargeAmount > 0 && (
                  <div className="flex justify-between text-neutral-800">
                    <span>Service Charge ({bill.serviceChargeRate}%):</span>
                    <span>₹{bill.serviceChargeAmount.toFixed(2)}</span>
                  </div>
                )}
                {bill.roundingAdjustment !== 0 && (
                  <div className="flex justify-between text-neutral-600 text-[10px]">
                    <span>Rounding:</span>
                    <span>{bill.roundingAdjustment > 0 ? '+' : ''}₹{bill.roundingAdjustment.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Net Payable & Settlement */}
              <div className="py-2.5 border-b border-dashed border-neutral-400 space-y-1">
                <div className="flex justify-between items-center text-sm font-bold text-black pt-1">
                  <span>NET PAYABLE:</span>
                  <span className="text-base text-black">₹{bill.finalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-emerald-700 font-semibold">
                  <span>Paid Amount:</span>
                  <span>₹{bill.paidAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-rose-700 font-bold">
                  <span>Balance Due:</span>
                  <span>₹{bill.balanceAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Payments Breakdown */}
              {bill.payments.length > 0 && (
                <div className="py-2 border-b border-dashed border-neutral-400 space-y-1 text-[10px]">
                  <span className="font-bold text-neutral-800 block">SETTLEMENT RECORD:</span>
                  {bill.payments.map((p) => (
                    <div key={p.id} className="bg-neutral-100 p-1.5 rounded flex flex-col gap-0.5">
                      <div className="flex justify-between font-semibold text-neutral-800">
                        <span>{p.paymentMethod === 'SIMULATED_UPI' ? '📱 UPI (SIMULATED)' : '💵 CASH'}</span>
                        <span>₹{p.amount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-[9px] text-neutral-600">
                        <span>Ref: {p.transactionRef}</span>
                        <span>{new Date(p.createdAt).toLocaleTimeString()}</span>
                      </div>
                      {p.paymentMethod === 'CASH' && p.tenderedAmount && (
                        <div className="flex justify-between text-[9px] text-neutral-500">
                          <span>Tendered: ₹{p.tenderedAmount.toFixed(2)}</span>
                          <span>Change: ₹{(p.changeReturned || 0).toFixed(2)}</span>
                        </div>
                      )}
                      {p.isSimulated && (
                        <span className="text-[8px] text-amber-700 font-mono font-medium">
                          * Simulated Sandbox Demo (Cashier Verified)
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Split Shares if present */}
              {bill.isSplit && bill.splits.length > 0 && (
                <div className="py-2 border-b border-dashed border-neutral-400 space-y-1 text-[10px]">
                  <span className="font-bold text-neutral-800 block">SPLIT BREAKDOWN ({bill.splitCount} DINERS):</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {bill.splits.map((s) => (
                      <div
                        key={s.id}
                        className={`p-1.5 rounded border text-[9px] ${
                          s.status === 'PAID'
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-neutral-50 border-neutral-300 text-neutral-700'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>Share #{s.splitNumber}</span>
                          <span>{s.status}</span>
                        </div>
                        <p className="font-semibold text-neutral-900">₹{s.shareAmount.toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Receipt Footer */}
              <div className="pt-3 text-center text-[10px] text-neutral-600 space-y-1">
                <p className="italic">{bill.receiptFooter}</p>
                <p className="text-[9px] text-neutral-500">AURA RESTAURANT OS • GST COMPLIANT INVOICE</p>
              </div>
            </div>
          ) : (
            /* Standard A4 Formal Tax Invoice View */
            <div className="p-8 rounded-2xl bg-[#11131a] border border-[#232634] text-neutral-200 space-y-6">
              {/* Header */}
              <div className="flex justify-between items-start pb-6 border-b border-[#232634]">
                <div>
                  <h3 className="text-xl font-bold text-white tracking-wide">{bill.restaurantName}</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mt-1">{bill.restaurantAddress}</p>
                  <p className="text-xs text-neutral-400 mt-0.5">Ph: {bill.restaurantPhone} | Email: {bill.restaurantEmail}</p>
                  <div className="mt-2 flex gap-4 text-xs font-mono text-[#ff6200]">
                    <span>GSTIN: {bill.gstNumber}</span>
                    <span>FSSAI: {bill.fssaiLicense}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase tracking-widest text-neutral-400 font-mono font-semibold">TAX INVOICE</span>
                  <h2 className="text-2xl font-mono font-bold text-white mt-1">{bill.invoiceNumber}</h2>
                  <p className="text-xs text-neutral-400 mt-1">Date: {new Date(bill.createdAt).toLocaleDateString('en-IN')}</p>
                  <span
                    className={`inline-block mt-2 text-xs font-mono px-3 py-1 rounded-full uppercase tracking-wider font-semibold border ${
                      isPaid
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                    }`}
                  >
                    {bill.status}
                  </span>
                </div>
              </div>

              {/* Table & Guest Details */}
              <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-[#161822] border border-[#232634] text-xs">
                <div>
                  <span className="text-neutral-400 block font-mono text-[10px] uppercase">Table Allocation</span>
                  <p className="font-semibold text-white mt-0.5">Table #{bill.tableNumber} ({bill.section})</p>
                </div>
                <div>
                  <span className="text-neutral-400 block font-mono text-[10px] uppercase">Order Reference</span>
                  <p className="font-semibold text-white mt-0.5">#{bill.orderNumber}</p>
                </div>
                <div>
                  <span className="text-neutral-400 block font-mono text-[10px] uppercase">Guest Name</span>
                  <p className="font-semibold text-white mt-0.5">{bill.customerName || 'Walk-in Guest'}</p>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#171922] text-neutral-400 border-y border-[#232634]">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Item Description</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Price (INR)</th>
                      <th className="py-2.5 px-3 text-right">Total (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e202b]">
                    {bill.items.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-[#14161f]">
                        <td className="py-2.5 px-3 text-neutral-500 font-mono">{idx + 1}</td>
                        <td className="py-2.5 px-3">
                          <span className="font-medium text-white">{item.name}</span>
                          {item.specialNotes && (
                            <span className="block text-[11px] text-amber-400/80 italic">{item.specialNotes}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-mono">₹{item.price.toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-medium text-white">
                          ₹{item.total.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Tax & Total Summary */}
              <div className="flex justify-end pt-4">
                <div className="w-full max-w-sm space-y-2 text-xs">
                  <div className="flex justify-between py-1 text-neutral-300">
                    <span>Food Subtotal:</span>
                    <span className="font-mono font-semibold">₹{bill.foodSubtotal.toFixed(2)}</span>
                  </div>
                  {bill.discountAmount > 0 && (
                    <div className="flex justify-between py-1 text-rose-400">
                      <span>Discount ({bill.discountType} {bill.discountRate > 0 ? `${bill.discountRate}%` : ''}):</span>
                      <span className="font-mono font-semibold">-₹{bill.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-1 text-neutral-300">
                    <span>Taxable Value:</span>
                    <span className="font-mono">₹{bill.taxableAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-neutral-400">
                    <span>CGST (2.5%):</span>
                    <span className="font-mono">₹{bill.cgstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-neutral-400">
                    <span>SGST (2.5%):</span>
                    <span className="font-mono">₹{bill.sgstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-neutral-300">
                    <span>Total GST (5.0%):</span>
                    <span className="font-mono font-medium">₹{bill.totalGst.toFixed(2)}</span>
                  </div>
                  {bill.serviceChargeAmount > 0 && (
                    <div className="flex justify-between py-1 text-neutral-300">
                      <span>Service Charge ({bill.serviceChargeRate}%):</span>
                      <span className="font-mono">₹{bill.serviceChargeAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {bill.roundingAdjustment !== 0 && (
                    <div className="flex justify-between py-1 text-neutral-400">
                      <span>Rounding Adjustment:</span>
                      <span className="font-mono">{bill.roundingAdjustment > 0 ? '+' : ''}₹{bill.roundingAdjustment.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-3 border-t border-b border-[#2a2d3d] text-base font-bold text-white">
                    <span>Net Amount Payable:</span>
                    <span className="text-[#ff6200] font-mono">₹{bill.finalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-emerald-400 font-semibold">
                    <span>Amount Paid:</span>
                    <span className="font-mono">₹{bill.paidAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-rose-400 font-bold">
                    <span>Balance Due:</span>
                    <span className="font-mono">₹{bill.balanceAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#1f212b] bg-[#11131a]">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-neutral-800 text-white font-medium hover:bg-neutral-700 transition-colors flex items-center gap-2 text-xs"
            >
              <Printer className="w-4 h-4" /> Print Invoice
            </button>
            <button
              onClick={handleDownloadTextInvoice}
              className="px-4 py-2 rounded-xl bg-neutral-800 text-white font-medium hover:bg-neutral-700 transition-colors flex items-center gap-2 text-xs"
            >
              <Download className="w-4 h-4" /> Download Receipt (.txt)
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!isPaid && onOpenPayment && (
              <button
                onClick={() => {
                  onClose();
                  onOpenPayment(bill);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#ff6200] to-[#e05600] text-white font-semibold hover:from-[#ff771f] hover:to-[#eb610a] transition-all shadow-glow-orange flex items-center gap-2 text-xs"
              >
                <CreditCard className="w-4 h-4" /> Settle Payment (₹{bill.balanceAmount.toFixed(2)})
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-neutral-700 text-neutral-300 hover:bg-neutral-800 transition-colors text-xs"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
