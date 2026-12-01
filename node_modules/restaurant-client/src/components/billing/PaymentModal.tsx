import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  Banknote,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  Users,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { BillDTO, PaymentMethod, SimulatedUPIQrResponse } from '../../types/billing';
import { processPaymentApi, fetchSimulatedUPIQrApi, splitBillApi } from '../../api/billing';
import { useAuth } from '../../context/AuthContext';

interface PaymentModalProps {
  bill: BillDTO | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (updatedBill: BillDTO) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  bill,
  isOpen,
  onClose,
  onPaymentSuccess,
}) => {
  const { token } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [selectedSplitNumber, setSelectedSplitNumber] = useState<number | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [tenderedAmount, setTenderedAmount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paymentResult, setPaymentResult] = useState<{
    changeReturned?: number;
    transactionRef: string;
    isSimulated?: boolean;
  } | null>(null);

  // Simulated UPI State
  const [upiQrData, setUpiQrData] = useState<SimulatedUPIQrResponse | null>(null);
  const [isLoadingQr, setIsLoadingQr] = useState<boolean>(false);

  // Split bill tool
  const [isSplitMode, setIsSplitMode] = useState<boolean>(false);
  const [splitCount, setSplitCount] = useState<number>(2);

  // Sync initial pay amount with bill balance or active split
  useEffect(() => {
    if (bill) {
      if (bill.isSplit && bill.splits.length > 0) {
        // Find first unpaid split
        const firstUnpaid = bill.splits.find((s) => s.status !== 'PAID');
        if (firstUnpaid) {
          setSelectedSplitNumber(firstUnpaid.splitNumber);
          setPayAmount(firstUnpaid.shareAmount);
          setTenderedAmount(firstUnpaid.shareAmount);
        } else {
          setSelectedSplitNumber(null);
          setPayAmount(bill.balanceAmount);
          setTenderedAmount(bill.balanceAmount);
        }
      } else {
        setSelectedSplitNumber(null);
        setPayAmount(bill.balanceAmount);
        setTenderedAmount(bill.balanceAmount);
      }
      setPaymentResult(null);
      setErrorMessage(null);
    }
  }, [bill]);

  // Load Simulated UPI QR code when UPI mode is active
  useEffect(() => {
    if (bill && paymentMethod === 'SIMULATED_UPI' && isOpen) {
      let active = true;
      setIsLoadingQr(true);
      fetchSimulatedUPIQrApi(bill.id, payAmount, token)
        .then((res) => {
          if (active) setUpiQrData(res);
        })
        .catch((err) => {
          if (active) setErrorMessage(err.message);
        })
        .finally(() => {
          if (active) setIsLoadingQr(false);
        });
      return () => {
        active = false;
      };
    }
  }, [bill, paymentMethod, payAmount, isOpen, token]);

  if (!isOpen || !bill) return null;

  // Change returned calculation for Cash
  const changeDue = Math.max(0, Math.round((tenderedAmount - payAmount) * 100) / 100);

  // Handle Split Action
  const handleSplitBill = async () => {
    if (!bill) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const updated = await splitBillApi(bill.id, splitCount, token);
      onPaymentSuccess(updated);
      setIsSplitMode(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to split bill.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Payment
  const handleProcessPayment = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await processPaymentApi(
        {
          billId: bill.id,
          paymentMethod,
          amount: payAmount,
          tenderedAmount: paymentMethod === 'CASH' ? tenderedAmount : undefined,
          splitNumber: selectedSplitNumber || undefined,
        },
        token
      );

      setPaymentResult({
        changeReturned: result.changeReturned,
        transactionRef: result.payment.transactionRef,
        isSimulated: result.payment.isSimulated,
      });

      onPaymentSuccess(result.bill);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to process payment.';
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
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white tracking-wide">POS Payment Settlement</h3>
              <p className="text-xs text-neutral-400">
                Invoice {bill.invoiceNumber} • Table #{bill.tableNumber} • Due: ₹{bill.balanceAmount.toFixed(2)}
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

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Success Banner */}
          {paymentResult ? (
            <div className="p-5 rounded-2xl bg-[#0e1f16] border border-emerald-500/40 text-center space-y-3 animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Payment Recorded Successfully</h4>
                <p className="text-xs text-emerald-300/90 font-mono mt-0.5">
                  Ref: {paymentResult.transactionRef}
                </p>
              </div>

              {paymentResult.changeReturned !== undefined && paymentResult.changeReturned > 0 && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-xs">
                  <span className="text-neutral-400 block">Change to Return to Guest:</span>
                  <span className="text-xl font-bold font-mono text-emerald-300">
                    ₹{paymentResult.changeReturned.toFixed(2)}
                  </span>
                </div>
              )}

              {paymentResult.isSimulated && (
                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300 flex items-center justify-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>SIMULATED UPI TRANSACTION (TEST SANDBOX DEMO)</span>
                </div>
              )}

              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors text-xs"
              >
                Close & View Updated Receipt
              </button>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-400 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Outstanding Balance Banner */}
              <div className="p-4 rounded-xl bg-[#14161f] border border-[#232634] flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono text-neutral-400 uppercase">Outstanding Balance</span>
                  <p className="text-xs text-neutral-400 mt-0.5">Total Bill: ₹{bill.finalAmount.toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-mono font-bold text-[#ff6200]">
                    ₹{bill.balanceAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Split Bill Management Section */}
              {bill.isSplit ? (
                <div className="space-y-2 p-3.5 rounded-xl bg-[#151722] border border-purple-500/30">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-purple-300 flex items-center gap-1.5">
                      <Users className="w-4 h-4" /> Split Check ({bill.splitCount} Diners)
                    </span>
                    <span className="text-[11px] text-neutral-400">Select share to settle</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {bill.splits.map((s) => {
                      const isSelected = selectedSplitNumber === s.splitNumber;
                      const isSplitPaid = s.status === 'PAID';
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={isSplitPaid}
                          onClick={() => {
                            setSelectedSplitNumber(s.splitNumber);
                            setPayAmount(s.shareAmount);
                            setTenderedAmount(s.shareAmount);
                          }}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                            isSplitPaid
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 opacity-60 cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#ff6200]/15 border-[#ff6200] text-white shadow-glow-orange'
                              : 'bg-[#10121a] border-neutral-800 text-neutral-300 hover:border-neutral-700'
                          }`}
                        >
                          <div className="flex justify-between font-mono text-[10px]">
                            <span>Diner #{s.splitNumber}</span>
                            <span className={isSplitPaid ? 'text-emerald-400 font-bold' : 'text-neutral-400'}>
                              {s.status}
                            </span>
                          </div>
                          <p className="text-sm font-bold font-mono mt-1">₹{s.shareAmount.toFixed(2)}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Prompt to Split if needed */
                <div>
                  {!isSplitMode ? (
                    <button
                      type="button"
                      onClick={() => setIsSplitMode(true)}
                      className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1.5 font-medium transition-colors"
                    >
                      <Users className="w-3.5 h-3.5" /> Split this bill across multiple diners?
                    </button>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-[#151722] border border-purple-500/30 space-y-3 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-purple-300">Split Bill Tool</span>
                        <button
                          type="button"
                          onClick={() => setIsSplitMode(false)}
                          className="text-neutral-400 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="text-neutral-300">Number of Diners:</label>
                        <div className="flex items-center gap-1.5">
                          {[2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setSplitCount(n)}
                              className={`w-8 h-8 rounded-lg font-mono font-bold text-xs border ${
                                splitCount === n
                                  ? 'bg-purple-600 border-purple-400 text-white'
                                  : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        ₹{bill.balanceAmount.toFixed(2)} split {splitCount} ways = approx.{' '}
                        <strong className="text-white font-mono">
                          ₹{(bill.balanceAmount / splitCount).toFixed(2)} each
                        </strong>
                      </p>
                      <button
                        type="button"
                        onClick={handleSplitBill}
                        disabled={isSubmitting}
                        className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-colors text-xs"
                      >
                        Confirm Bill Split
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
                  Select Payment Tender
                </label>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CASH')}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                      paymentMethod === 'CASH'
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-semibold shadow-sm'
                        : 'bg-[#151720] border-[#232634] text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-emerald-400" />
                    <div className="text-left">
                      <span className="block text-white">Cash Payment</span>
                      <span className="text-[10px] text-neutral-400">Currency notes & change</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('SIMULATED_UPI')}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                      paymentMethod === 'SIMULATED_UPI'
                        ? 'bg-[#ff6200]/15 border-[#ff6200] text-[#ff771f] font-semibold shadow-sm'
                        : 'bg-[#151720] border-[#232634] text-neutral-400 hover:text-white'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-[#ff6200]" />
                    <div className="text-left">
                      <span className="block text-white">Simulated UPI</span>
                      <span className="text-[10px] text-neutral-400">Sandbox QR Demo</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Cash Payment Flow */}
              {paymentMethod === 'CASH' && (
                <div className="p-4 rounded-xl bg-[#13151f] border border-[#232634] space-y-3 text-xs">
                  <div>
                    <label className="text-neutral-400 block mb-1">Payable Amount (₹)</label>
                    <input
                      type="number"
                      value={payAmount}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPayAmount(val);
                        setTenderedAmount(val);
                      }}
                      className="w-full bg-[#0c0d12] border border-[#2a2d3c] rounded-xl px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Cash Tendered by Guest (₹)</label>
                    <input
                      type="number"
                      value={tenderedAmount}
                      onChange={(e) => setTenderedAmount(Number(e.target.value))}
                      className="w-full bg-[#0c0d12] border border-[#2a2d3c] rounded-xl px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Quick cash denomination buttons */}
                  <div className="flex gap-2 pt-1">
                    {[100, 200, 500, 2000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTenderedAmount((prev) => Math.max(payAmount, prev + amt))}
                        className="text-[10px] font-mono px-2 py-1 rounded bg-neutral-800 text-neutral-300 border border-neutral-700 hover:text-white"
                      >
                        +₹{amt}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setTenderedAmount(payAmount)}
                      className="text-[10px] font-mono px-2 py-1 rounded bg-neutral-800 text-neutral-300 border border-neutral-700 hover:text-white"
                    >
                      Exact
                    </button>
                  </div>

                  {/* Change Due Display */}
                  <div className="p-3 rounded-lg bg-[#0e1017] border border-[#232634] flex justify-between items-center font-mono">
                    <span className="text-neutral-400">Change Due:</span>
                    <span className={`text-base font-bold ${changeDue > 0 ? 'text-emerald-400' : 'text-neutral-400'}`}>
                      ₹{changeDue.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              {/* Simulated UPI Flow */}
              {paymentMethod === 'SIMULATED_UPI' && (
                <div className="p-4 rounded-xl bg-[#13151f] border border-[#232634] space-y-4 text-xs">
                  {/* Strict Simulator Disclaimer Notice */}
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-amber-300 text-[11px]">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-semibold">SIMULATED UPI TRANSACTION ONLY</strong>
                      <span>
                        This dynamic QR code is generated for local testing. It does NOT connect to live banking networks.
                        Cashiers verify and complete the simulation below.
                      </span>
                    </div>
                  </div>

                  {/* Dynamic QR Code Canvas */}
                  <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-white text-black space-y-2">
                    {isLoadingQr ? (
                      <div className="w-48 h-48 flex items-center justify-center text-neutral-500 text-xs">
                        Generating Simulated QR...
                      </div>
                    ) : upiQrData?.qrCodeDataUrl ? (
                      <>
                        <img
                          src={upiQrData.qrCodeDataUrl}
                          alt="Simulated UPI QR"
                          className="w-48 h-48 rounded"
                        />
                        <div className="text-center font-mono text-[10px] text-neutral-700">
                          <p className="font-bold">{upiQrData.payeeName}</p>
                          <p>{upiQrData.payeeVpa}</p>
                          <p className="font-bold text-xs text-black mt-0.5">Amount: ₹{payAmount.toFixed(2)}</p>
                        </div>
                      </>
                    ) : (
                      <div className="w-48 h-48 flex items-center justify-center text-neutral-500">
                        Unable to load QR
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        {!paymentResult && (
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
              onClick={handleProcessPayment}
              disabled={isSubmitting || payAmount <= 0}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-semibold hover:from-emerald-500 hover:to-emerald-400 transition-all shadow-glow-emerald flex items-center gap-2 text-xs disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Recording Payment...</span>
              ) : paymentMethod === 'CASH' ? (
                <>
                  <Banknote className="w-4 h-4" /> Settle Cash (₹{payAmount.toFixed(2)})
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Simulate UPI Settlement (₹{payAmount.toFixed(2)})
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
