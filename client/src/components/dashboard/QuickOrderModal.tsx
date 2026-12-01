import React, { useState } from 'react';
import { X, Plus, Check } from 'lucide-react';
import { Order } from '../../types/restaurant';

interface QuickOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

const sampleMenuItems = [
  { id: 'm-1', name: 'Smoked Truffle Ribeye', price: 58.0, category: 'Mains' },
  { id: 'm-2', name: 'Pan-Seared Chilean Seabass', price: 46.0, category: 'Mains' },
  { id: 'm-3', name: 'Wood-fired Burrata Margherita', price: 24.0, category: 'Pizza' },
  { id: 'm-4', name: 'Wagyu Smash Burger Trio', price: 26.0, category: 'Burgers' },
  { id: 'm-5', name: 'Blood Orange Spritz', price: 13.0, category: 'Cocktails' },
];

export const QuickOrderModal: React.FC<QuickOrderModalProps> = ({
  isOpen,
  onClose,
  onOrderCreated,
}) => {
  const [tableNumber, setTableNumber] = useState<number>(3);
  const [customerName, setCustomerName] = useState<string>('Guest Walk-In');
  const [selectedItems, setSelectedItems] = useState<{ [id: string]: number }>({
    'm-1': 1,
    'm-5': 2,
  });

  if (!isOpen) return null;

  const toggleQuantity = (id: string, delta: number) => {
    setSelectedItems((prev) => {
      const current = prev[id] || 0;
      const next = current + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const calculatedItems = Object.entries(selectedItems).map(([id, qty]) => {
    const item = sampleMenuItems.find((m) => m.id === id)!;
    return {
      id,
      name: item.name,
      quantity: qty,
      unitPrice: item.price,
      category: item.category,
    };
  });

  const subtotal = calculatedItems.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const tax = subtotal * 0.08;
  const finalTotal = subtotal + tax;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (calculatedItems.length === 0) {
      alert('Please select at least one menu item.');
      return;
    }

    const randomTicket = Math.floor(1050 + Math.random() * 50);
    const newOrder: Order = {
      id: `ord-${randomTicket}`,
      orderNumber: `#ORD-${randomTicket}`,
      tableNumber: Number(tableNumber),
      customerName,
      items: calculatedItems,
      totalAmount: subtotal,
      taxAmount: tax,
      discountAmount: 0,
      finalAmount: finalTotal,
      status: 'preparing',
      paymentStatus: 'paid',
      orderType: Number(tableNumber) > 0 ? 'dine-in' : 'takeaway',
      createdAt: 'Just now',
      updatedAt: 'Just now',
    };

    onOrderCreated(newOrder);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161f] border border-[#272a39] w-full max-w-lg rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-[#222533]">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Create Quick Order (Demo)</h3>
            <p className="text-xs text-neutral-400">Instantly generate a test order for live dashboard validation</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#202330]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Customer / Guest</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1">Table Number (0 = Takeaway)</label>
              <input
                type="number"
                min="0"
                max="24"
                value={tableNumber}
                onChange={(e) => setTableNumber(Number(e.target.value))}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-neutral-400 block mb-2 font-mono uppercase text-[10px] tracking-wider">
              Select Sample Dishes
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {sampleMenuItems.map((item) => {
                const qty = selectedItems[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-[#0e1015] border border-[#1f222e]"
                  >
                    <div>
                      <p className="text-white font-medium">{item.name}</p>
                      <p className="text-[10px] text-neutral-400 font-mono">${item.price.toFixed(2)}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleQuantity(item.id, -1)}
                        className="w-6 h-6 rounded-lg bg-[#1f222e] hover:bg-[#2a2f40] text-white flex items-center justify-center font-bold"
                      >
                        -
                      </button>
                      <span className="w-5 text-center font-mono font-bold text-white">{qty}</span>
                      <button
                        type="button"
                        onClick={() => toggleQuantity(item.id, 1)}
                        className="w-6 h-6 rounded-lg bg-[#ff6200] hover:bg-[#ff771f] text-white flex items-center justify-center font-bold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0e1015] border border-[#1f222e] flex items-center justify-between font-mono">
            <span className="text-neutral-400">Total with 8% Tax:</span>
            <span className="text-base font-bold text-[#ff8533]">${finalTotal.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#1e212d] hover:bg-[#282c3c] text-neutral-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-white text-xs font-semibold shadow-glow-orange-sm"
            >
              <Check className="w-4 h-4" />
              Add Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
