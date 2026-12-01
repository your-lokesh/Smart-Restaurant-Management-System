import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { CartItem, CustomerTable, CustomerRestaurant } from '../../types/customer';
import { VegNonVegBadge } from '../menu/VegNonVegBadge';

interface CustomerCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  table: CustomerTable;
  restaurant: CustomerRestaurant;
  onUpdateQuantity: (menuItemId: string, newQty: number) => void;
  onRemoveItem: (menuItemId: string) => void;
  onEditCustomization: (item: CartItem) => void;
  onConfirmOrder: (orderDetails: {
    customerName?: string;
    customerPhone?: string;
    specialNotes?: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export const CustomerCartDrawer: React.FC<CustomerCartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  table,
  restaurant,
  onUpdateQuantity,
  onRemoveItem,
  onEditCustomization,
  onConfirmOrder,
  isSubmitting,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');

  if (!isOpen) return null;

  // Compute Subtotal, 5% GST, and Total
  const subtotal = cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  const taxRate = restaurant.taxRate || 5.0;
  const tax = Math.round(subtotal * (taxRate / 100));
  const total = subtotal + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || isSubmitting) return;

    await onConfirmOrder({
      customerName: customerName.trim() || undefined,
      specialNotes: specialNotes.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-[#10121a] border-l border-[#202332] h-full flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-250">
        {/* Drawer Header */}
        <div className="p-4 border-b border-[#1d202d] bg-[#0c0d13] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#ff6200]/15 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200]">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Your Dining Order</h2>
              <p className="text-[10px] text-neutral-400 font-mono">
                Table #{table.tableNumber} • {table.section}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#1a1c27] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-neutral-400">
              <ShoppingBag className="w-12 h-12 text-neutral-600 mb-3 stroke-[1.2]" />
              <p className="text-sm font-bold text-white">Your Cart is Empty</p>
              <p className="text-xs text-neutral-500 mt-1 max-w-xs">
                Add culinary dishes from the digital menu to build your table order.
              </p>
              <button
                onClick={onClose}
                className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-[#ff6200] hover:bg-[#e05600] text-white transition shadow-glow-orange"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const itemTotal = item.menuItem.price * item.quantity;
              return (
                <div
                  key={item.menuItem.id}
                  className="p-3.5 rounded-xl bg-[#141620] border border-[#212433] space-y-2.5 transition hover:border-[#2d3145]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5">
                        <VegNonVegBadge isVeg={item.menuItem.isVeg} size="sm" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white leading-snug">
                          {item.menuItem.name}
                        </h4>
                        <p className="text-[11px] font-mono font-semibold text-[#ff6200]">
                          ₹{item.menuItem.price}{' '}
                          <span className="text-neutral-500 text-[10px]">each</span>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.menuItem.id)}
                      className="text-neutral-500 hover:text-rose-400 p-1 transition"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Customizations Tag */}
                  {(item.spiceLevel || item.specialNotes) && (
                    <div
                      onClick={() => onEditCustomization(item)}
                      className="p-2 rounded-lg bg-[#0c0d13] border border-[#1e212f] text-[10px] text-neutral-300 flex items-center justify-between cursor-pointer hover:border-[#ff6200]/40 transition"
                    >
                      <div className="space-y-0.5 truncate">
                        {item.spiceLevel && (
                          <span className="flex items-center gap-1 text-[#ff771f] font-semibold">
                            <Flame className="w-2.5 h-2.5" /> {item.spiceLevel}
                          </span>
                        )}
                        {item.specialNotes && (
                          <span className="text-neutral-400 truncate block">
                            "{item.specialNotes}"
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] font-mono text-neutral-400 underline shrink-0 ml-2">
                        Edit
                      </span>
                    </div>
                  )}

                  {/* Quantity Stepper & Row Total */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center rounded-lg bg-[#0c0d13] border border-[#232737] p-0.5">
                      <button
                        onClick={() => onUpdateQuantity(item.menuItem.id, item.quantity - 1)}
                        className="p-1 rounded text-neutral-400 hover:text-white hover:bg-[#202332] transition"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold font-mono text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(item.menuItem.id, item.quantity + 1)}
                        className="p-1 rounded text-neutral-400 hover:text-white hover:bg-[#202332] transition"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-xs font-mono font-bold text-white">
                      ₹{itemTotal}
                    </span>
                  </div>
                </div>
              );
            })
          )}

          {/* Table Instructions and Customer Name (Only when cart has items) */}
          {cart.length > 0 && (
            <div className="pt-3 border-t border-[#1d202d] space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Your Name <span className="text-neutral-500 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Arjun"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-[#0c0d13] border border-[#232737] text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Table Instructions & Allergies
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Nut allergy, please serve drinks immediately..."
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-[#0c0d13] border border-[#232737] text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Bill Summary & Place Order */}
        {cart.length > 0 && (
          <div className="p-4 border-t border-[#1d202d] bg-[#0c0d13] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-neutral-400">
                <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="font-mono text-white">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Restaurant GST ({taxRate}%)</span>
                <span className="font-mono text-white">₹{tax}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-1.5 border-t border-[#1d202d] text-white">
                <span>Grand Total</span>
                <span className="font-mono text-[#ff6200] text-base font-black">
                  ₹{total}
                </span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting || cart.length === 0}
              className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-[#ff6200] hover:bg-[#e05600] transition flex items-center justify-center gap-2 shadow-glow-orange disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Sending Order to Kitchen...</span>
                </>
              ) : (
                <>
                  <span>Confirm & Send to Kitchen</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-[10px] text-center text-neutral-500">
              Orders are sent directly to the chef's KDS station for immediate preparation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
