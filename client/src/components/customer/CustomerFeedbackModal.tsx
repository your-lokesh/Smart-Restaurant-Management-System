import React, { useState } from 'react';
import {
  X,
  Star,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Utensils,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import { submitFeedbackApi } from '../../api/analytics';

interface CustomerFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  tableId?: string;
  tableNumber?: number;
  orderId?: string;
}

export const CustomerFeedbackModal: React.FC<CustomerFeedbackModalProps> = ({
  isOpen,
  onClose,
  tableId,
  tableNumber,
  orderId,
}) => {
  const [foodRating, setFoodRating] = useState<number>(5);
  const [serviceRating, setServiceRating] = useState<number>(5);
  const [overallRating, setOverallRating] = useState<number>(5);
  const [writtenReview, setWrittenReview] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await submitFeedbackApi({
        tableId,
        orderId,
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        foodRating,
        serviceRating,
        overallRating,
        writtenReview: writtenReview.trim() || undefined,
      });

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 2500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit review.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStarSelector = (
    label: string,
    rating: number,
    setRating: (r: number) => void,
    icon: React.ElementType,
    description: string
  ) => {
    const starLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Exceptional'];
    const Icon = icon;
    return (
      <div className="space-y-1.5 p-3.5 rounded-xl bg-[#14161f] border border-[#232635]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white flex items-center gap-2">
            <Icon className="w-4 h-4 text-[#ff6200]" />
            {label}
          </span>
          <span className="text-[11px] font-mono text-[#ff771f] font-bold">
            {rating} ★ ({starLabels[rating]})
          </span>
        </div>
        <p className="text-[10px] text-neutral-400">{description}</p>
        <div className="flex items-center gap-2 pt-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="p-1 rounded-lg transition-transform hover:scale-110 focus:outline-none"
            >
              <Star
                className={`w-6 h-6 transition-colors ${
                  star <= rating
                    ? 'fill-[#ff6200] text-[#ff6200]'
                    : 'text-neutral-600 hover:text-neutral-400'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#0c0d12] border border-[#262833] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f212b] bg-[#11131a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ff6200]/15 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white tracking-wide">Rate Your Dining Experience</h3>
              <p className="text-xs text-neutral-400">
                {tableNumber ? `Table #${tableNumber} • ` : ''}Help us elevate our gastronomy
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

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[75vh]">
          {isSuccess ? (
            <div className="py-8 text-center space-y-3 animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-glow-emerald">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-white">Thank You for Your Review!</h4>
              <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                Your feedback has been recorded and helps our culinary brigade deliver perfection.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-400 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Star Rating 1: Overall Experience */}
              {renderStarSelector(
                'Overall Experience',
                overallRating,
                setOverallRating,
                Sparkles,
                'Atmosphere, pacing, and total impression'
              )}

              {/* Star Rating 2: Food Quality */}
              {renderStarSelector(
                'Food & Flavor Quality',
                foodRating,
                setFoodRating,
                Utensils,
                'Taste, temperature, seasoning, and presentation'
              )}

              {/* Star Rating 3: Hospitality & Service */}
              {renderStarSelector(
                'Service & Hospitality',
                serviceRating,
                setServiceRating,
                HeartHandshake,
                'Server attentiveness, speed, and courtesy'
              )}

              {/* Written Review */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-300 block flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#ff6200]" /> Written Review (Optional)
                </label>
                <textarea
                  rows={3}
                  value={writtenReview}
                  onChange={(e) => setWrittenReview(e.target.value)}
                  placeholder="Tell us what you loved or how we can improve..."
                  className="w-full bg-[#11131a] border border-[#2b2e3e] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              {/* Guest Name & Phone */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Your Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Priya Roy"
                    className="w-full bg-[#11131a] border border-[#2b2e3e] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91..."
                    className="w-full bg-[#11131a] border border-[#2b2e3e] rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
                  />
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#ff6200] to-[#e05600] text-white font-semibold hover:from-[#ff771f] hover:to-[#eb610a] transition-all shadow-glow-orange text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting Review...' : 'Submit Feedback ★'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
