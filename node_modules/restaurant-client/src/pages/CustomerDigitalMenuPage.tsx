import React, { useState, useEffect, useCallback } from 'react';
import {
  UtensilsCrossed,
  Search,
  ShoppingBag,
  Clock,
  AlertCircle,
  Plus,
  Minus,
  ChevronRight,
  BellRing,
  Star,
  X,
} from 'lucide-react';
import { CustomerMenuData, CartItem, PlacedOrder } from '../types/customer';
import { MenuItem } from '../types/menu';
import { fetchCustomerMenuApi, placeCustomerOrderApi } from '../api/customer';
import { VegNonVegBadge } from '../components/menu/VegNonVegBadge';
import { CustomerItemCustomizerModal } from '../components/customer/CustomerItemCustomizerModal';
import { CustomerCartDrawer } from '../components/customer/CustomerCartDrawer';
import { CustomerOrderConfirmation } from '../components/customer/CustomerOrderConfirmation';
import { CustomerAssistanceModal } from '../components/customer/CustomerAssistanceModal';
import { CustomerFeedbackModal } from '../components/customer/CustomerFeedbackModal';

interface CustomerDigitalMenuPageProps {
  tableId: string;
}

export const CustomerDigitalMenuPage: React.FC<CustomerDigitalMenuPageProps> = ({ tableId }) => {
  const [data, setData] = useState<CustomerMenuData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [vegFilter, setVegFilter] = useState<'ALL' | 'VEG' | 'NON_VEG'>('ALL');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAssistanceOpen, setIsAssistanceOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<{
    item: MenuItem;
    existingCartItem?: CartItem | null;
  } | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Completed Order State
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);

  // Load Menu Data
  const loadMenu = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const menuData = await fetchCustomerMenuApi(tableId);
      setData(menuData);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to connect to restaurant server.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [tableId]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  // Cart Handlers
  const handleAddToCart = (item: MenuItem) => {
    setCustomizingItem({ item, existingCartItem: null });
  };

  const handleSaveCustomization = (
    item: MenuItem,
    quantity: number,
    spiceLevel: string,
    specialNotes: string
  ) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex((i) => i.menuItem.id === item.id);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          menuItem: item,
          quantity,
          spiceLevel,
          specialNotes: specialNotes.trim() || undefined,
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            menuItem: item,
            quantity,
            spiceLevel,
            specialNotes: specialNotes.trim() || undefined,
          },
        ];
      }
    });
  };

  const handleUpdateQuantity = (menuItemId: string, newQty: number) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((i) => i.menuItem.id !== menuItemId));
    } else {
      setCart((prev) =>
        prev.map((i) => (i.menuItem.id === menuItemId ? { ...i, quantity: newQty } : i))
      );
    }
  };

  const handleRemoveItem = (menuItemId: string) => {
    setCart((prev) => prev.filter((i) => i.menuItem.id !== menuItemId));
  };

  const handleConfirmOrder = async (orderDetails: {
    customerName?: string;
    specialNotes?: string;
  }) => {
    if (!data || cart.length === 0) return;
    setIsPlacingOrder(true);
    try {
      const placed = await placeCustomerOrderApi({
        tableId: data.table.id,
        customerName: orderDetails.customerName,
        specialNotes: orderDetails.specialNotes,
        items: cart.map((c) => ({
          menuItemId: c.menuItem.id,
          quantity: c.quantity,
          specialNotes: c.specialNotes
            ? `${c.spiceLevel ? `[${c.spiceLevel}] ` : ''}${c.specialNotes}`
            : c.spiceLevel
            ? `[${c.spiceLevel}]`
            : undefined,
        })),
      });

      setConfirmedOrder(placed);
      setCart([]);
      setIsCartOpen(false);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // If order is placed, show confirmation screen
  if (confirmedOrder) {
    return (
      <CustomerOrderConfirmation
        order={confirmedOrder}
        onOrderMore={() => {
          setConfirmedOrder(null);
          loadMenu();
        }}
      />
    );
  }

  // Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#07080a] flex flex-col items-center justify-center text-white p-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff6200] to-[#cc4e00] flex items-center justify-center text-white shadow-glow-orange animate-pulse mb-4">
          <UtensilsCrossed className="w-7 h-7" />
        </div>
        <h2 className="text-sm font-bold tracking-wider uppercase text-white font-mono">
          Connecting to Table Terminal...
        </h2>
        <p className="text-xs text-neutral-500 mt-1 font-mono">
          Loading live culinary menu and chef specials.
        </p>
      </div>
    );
  }

  // Error Screen
  if (errorMessage || !data) {
    return (
      <div className="min-h-screen bg-[#07080a] flex flex-col items-center justify-center text-white p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-base font-bold text-white">Table QR Code Not Recognized</h2>
        <p className="text-xs text-neutral-400 max-w-sm mt-1.5 leading-relaxed">
          {errorMessage || 'The table QR code seems to be invalid or deactivated.'}
        </p>
        <button
          onClick={loadMenu}
          className="mt-5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#ff6200] hover:bg-[#e05600] transition shadow-glow-orange"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Filter items
  const filteredItems = data.items.filter((item) => {
    // Category filter
    if (selectedCategoryId !== 'ALL' && item.categoryId !== selectedCategoryId) {
      return false;
    }
    // Veg/Non-Veg filter
    if (vegFilter === 'VEG' && !item.isVeg) return false;
    if (vegFilter === 'NON_VEG' && item.isVeg) return false;
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchAllergens = item.allergens?.toLowerCase().includes(q) || false;
      if (!matchName && !matchDesc && !matchAllergens) return false;
    }
    return true;
  });

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalCartSubtotal = cart.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#07080a] text-white pb-28">
      {/* 1. Mobile-First Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#07080a]/95 backdrop-blur-md border-b border-[#1a1c27] px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ff6200] to-[#d94800] flex items-center justify-center text-white shadow-glow-orange">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white leading-none">
                {data.restaurant.name}
              </h1>
              <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                Table #{data.table.tableNumber} • {data.table.section}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Assistance Button */}
            <button
              onClick={() => setIsAssistanceOpen(true)}
              className="p-2.5 rounded-xl bg-[#141620] hover:bg-[#1c1f2d] border border-[#232737] text-amber-400 hover:text-white transition flex items-center gap-1.5"
              title="Request Waiter Assistance"
            >
              <BellRing className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-bold hidden sm:inline">Assistance</span>
            </button>

            {/* Feedback Review Button */}
            <button
              onClick={() => setIsFeedbackOpen(true)}
              className="p-2.5 rounded-xl bg-[#141620] hover:bg-[#1c1f2d] border border-[#232737] text-amber-300 hover:text-amber-200 transition flex items-center gap-1.5"
              title="Leave Dining Review"
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-[11px] font-bold hidden sm:inline">Review</span>
            </button>

            {/* Cart Icon / Counter */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-xl bg-[#141620] hover:bg-[#1c1f2d] border border-[#232737] text-white transition flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 text-[#ff6200]" />
              {totalCartCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-[#ff6200] text-white shadow-glow-orange-sm">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 2. Restaurant Table Banner */}
      <div className="max-w-2xl mx-auto px-4 pt-4 pb-2">
        <div className="p-4 rounded-2xl bg-[#0f1118] border border-[#1b1e2a] shadow-card-dark flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#ff6200] font-bold">
              Digital Table Ordering
            </span>
            <h2 className="text-lg font-black text-white mt-0.5">
              Welcome to {data.table.name}
            </h2>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Assigned Server: <span className="text-neutral-200">{data.table.waiterName}</span>
            </p>
          </div>
          <div className="text-right font-mono text-[11px] text-neutral-400 hidden sm:block">
            <p className="text-emerald-400 font-bold">● Kitchen Open</p>
            <p className="text-[10px] text-neutral-500">{data.restaurant.openingHours}</p>
          </div>
        </div>
      </div>

      {/* 3. Search & Dietary Filter Tabs */}
      <div className="max-w-2xl mx-auto px-4 py-2 space-y-2.5">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search appetizers, steaks, pasta, mocktails..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl text-xs bg-[#11131a] border border-[#1e212d] text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dietary Switcher (Veg / Non-Veg) */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#11131a] border border-[#1e212d] text-xs">
          <button
            onClick={() => setVegFilter('ALL')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
              vegFilter === 'ALL'
                ? 'bg-[#222638] text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            All Items
          </button>
          <button
            onClick={() => setVegFilter('VEG')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              vegFilter === 'VEG'
                ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/30'
                : 'text-neutral-400 hover:text-emerald-300'
            }`}
          >
            <VegNonVegBadge isVeg={true} size="sm" />
            <span>Veg Only</span>
          </button>
          <button
            onClick={() => setVegFilter('NON_VEG')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              vegFilter === 'NON_VEG'
                ? 'bg-rose-950/70 text-rose-300 border border-rose-500/30'
                : 'text-neutral-400 hover:text-rose-300'
            }`}
          >
            <VegNonVegBadge isVeg={false} size="sm" />
            <span>Non-Veg</span>
          </button>
        </div>

        {/* Category Carousel Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategoryId('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
              selectedCategoryId === 'ALL'
                ? 'bg-[#ff6200] text-white shadow-glow-orange'
                : 'bg-[#12141c] text-neutral-400 hover:text-white border border-[#1e212d]'
            }`}
          >
            <span>All Categories</span>
            <span className={`px-1.5 rounded-full text-[10px] font-mono ${
              selectedCategoryId === 'ALL' ? 'bg-black/20 text-white' : 'bg-[#1b1e28] text-neutral-400'
            }`}>
              {data.items.length}
            </span>
          </button>

          {data.categories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#ff6200] text-white shadow-glow-orange'
                    : 'bg-[#12141c] text-neutral-400 hover:text-white border border-[#1e212d]'
                }`}
              >
                <span>{cat.name}</span>
                {cat._count?.items !== undefined && (
                  <span className={`px-1.5 rounded-full text-[10px] font-mono ${
                    isSelected ? 'bg-black/20 text-white' : 'bg-[#1b1e28] text-neutral-400'
                  }`}>
                    {cat._count.items}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Menu Items Section */}
      <main className="max-w-2xl mx-auto px-4 py-3">
        {filteredItems.length === 0 ? (
          <div className="py-16 text-center text-neutral-400">
            <UtensilsCrossed className="w-10 h-10 mx-auto text-neutral-600 mb-2 stroke-[1.2]" />
            <p className="text-sm font-bold text-white">No dishes found</p>
            <p className="text-xs text-neutral-500 mt-1">
              Try adjusting your search terms or dietary filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setVegFilter('ALL');
                setSelectedCategoryId('ALL');
              }}
              className="mt-3 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#161822] text-neutral-300 hover:text-white transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredItems.map((item) => {
              const inCart = cart.find((c) => c.menuItem.id === item.id);
              const isAvailable = item.isAvailable;

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl bg-[#0f1118] border transition-all duration-200 flex gap-3.5 ${
                    isAvailable
                      ? 'border-[#1b1e29] hover:border-[#ff6200]/40'
                      : 'border-[#1b1e29] opacity-60 grayscale-[40%]'
                  }`}
                >
                  {/* Dish Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      {/* Dietary Badges */}
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <VegNonVegBadge isVeg={item.isVeg} size="sm" />
                        {item.isSpicy && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/25">
                            Spicy 🔥
                          </span>
                        )}
                        {item.isVegan && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                            Vegan
                          </span>
                        )}
                        {item.isGlutenFree && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/25">
                            Gluten-Free
                          </span>
                        )}
                      </div>

                      {/* Name & Description */}
                      <h3 className="text-sm font-bold text-white leading-tight">
                        {item.name}
                      </h3>
                      <p className="text-xs text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Price and Preparation Time */}
                    <div className="flex items-center gap-3 mt-2.5">
                      <span className="text-base font-black font-mono text-[#ff6200]">
                        ₹{item.price}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-neutral-500" />
                        ~{item.prepTimeMinutes}m
                      </span>
                    </div>
                  </div>

                  {/* Photo & Add Action */}
                  <div className="w-28 flex flex-col items-center justify-between shrink-0">
                    <div className="w-28 h-24 rounded-xl overflow-hidden bg-[#161822] border border-[#232737] relative">
                      <img
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      {!isAvailable && (
                        <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-1 text-center">
                          <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                            86'd / Sold Out
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Add / Stepper Button */}
                    <div className="w-full mt-2">
                      {!isAvailable ? (
                        <button
                          disabled
                          className="w-full py-1.5 rounded-xl text-[11px] font-bold bg-[#181a24] text-neutral-500 border border-[#232635] cursor-not-allowed"
                        >
                          Unavailable
                        </button>
                      ) : inCart ? (
                        <div className="flex flex-col items-center gap-1 w-full">
                          <div className="flex items-center justify-between w-full rounded-xl bg-[#1a1c27] border border-[#ff6200]/50 p-0.5">
                            <button
                              onClick={() => handleUpdateQuantity(item.id, inCart.quantity - 1)}
                              className="p-1 rounded text-neutral-400 hover:text-white hover:bg-[#252838] transition"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold font-mono text-white">
                              {inCart.quantity}
                            </span>
                            <button
                              onClick={() => handleUpdateQuantity(item.id, inCart.quantity + 1)}
                              className="p-1 rounded text-neutral-400 hover:text-white hover:bg-[#252838] transition"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            onClick={() =>
                              setCustomizingItem({ item, existingCartItem: inCart })
                            }
                            className="text-[9px] text-neutral-400 underline hover:text-[#ff6200]"
                          >
                            Customize
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="w-full py-1.5 rounded-xl text-xs font-bold text-white bg-[#ff6200] hover:bg-[#e05600] transition shadow-glow-orange-sm flex items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* 5. Floating Bottom Cart Summary Bar */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 p-4 bg-gradient-to-t from-black via-[#07080a] to-transparent pointer-events-none">
          <div className="max-w-2xl mx-auto pointer-events-auto">
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-full p-3.5 rounded-2xl bg-[#ff6200] hover:bg-[#e05600] text-white font-bold transition shadow-2xl shadow-[#ff6200]/30 flex items-center justify-between animate-in slide-in-from-bottom-4 duration-200"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-black/20 flex items-center justify-center text-xs font-mono font-black">
                  {totalCartCount}
                </span>
                <span className="text-xs uppercase tracking-wider">View Table Order</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-base font-black">
                <span>₹{totalCartSubtotal}</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* 6. Customization Modal */}
      <CustomerItemCustomizerModal
        isOpen={!!customizingItem}
        item={customizingItem?.item || null}
        existingCartItem={customizingItem?.existingCartItem || null}
        onClose={() => setCustomizingItem(null)}
        onSave={handleSaveCustomization}
      />

      {/* 7. Slide-over Cart Drawer */}
      <CustomerCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        table={data.table}
        restaurant={data.restaurant}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onEditCustomization={(cItem) =>
          setCustomizingItem({ item: cItem.menuItem, existingCartItem: cItem })
        }
        onConfirmOrder={handleConfirmOrder}
        isSubmitting={isPlacingOrder}
      />

      {/* 8. Customer Assistance Modal */}
      <CustomerAssistanceModal
        isOpen={isAssistanceOpen}
        tableId={data.table.id}
        tableNumber={data.table.tableNumber}
        section={data.table.section}
        onClose={() => setIsAssistanceOpen(false)}
      />

      {/* 9. Customer Feedback Modal */}
      <CustomerFeedbackModal
        isOpen={isFeedbackOpen}
        tableId={data.table.id}
        tableNumber={data.table.tableNumber}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </div>
  );
};
