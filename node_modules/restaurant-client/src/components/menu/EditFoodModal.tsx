import React, { useState } from 'react';
import { X, Check, AlertCircle, Upload } from 'lucide-react';
import { Category, MenuItem, UpdateMenuItemPayload } from '../../types/menu';
import { VegNonVegBadge } from './VegNonVegBadge';
import { uploadMenuImageApi } from '../../api/menu';

interface EditFoodModalProps {
  isOpen: boolean;
  item: MenuItem | null;
  onClose: () => void;
  onSubmit: (id: string, payload: UpdateMenuItemPayload) => Promise<void>;
  categories: Category[];
  token: string | null;
}

export const EditFoodModal: React.FC<EditFoodModalProps> = ({
  isOpen,
  item,
  onClose,
  onSubmit,
  categories,
  token,
}) => {
  if (!isOpen || !item) return null;

  const [name, setName] = useState(item.name);
  const [description, setDescription] = useState(item.description);
  const [price, setPrice] = useState<number>(item.price);
  const [categoryId, setCategoryId] = useState<string>(item.categoryId);
  const [isVeg, setIsVeg] = useState<boolean>(item.isVeg);
  const [isVegan, setIsVegan] = useState<boolean>(item.isVegan);
  const [isGlutenFree, setIsGlutenFree] = useState<boolean>(item.isGlutenFree);
  const [isSpicy, setIsSpicy] = useState<boolean>(item.isSpicy);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState<number>(item.prepTimeMinutes);
  const [isAvailable, setIsAvailable] = useState<boolean>(item.isAvailable);
  const [imageUrl, setImageUrl] = useState<string>(item.imageUrl || '');
  const [allergens, setAllergens] = useState<string>(item.allergens || '');

  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    setIsUploading(true);
    setValidationError(null);
    try {
      const uploadedUrl = await uploadMenuImageApi(token, file);
      setImageUrl(uploadedUrl);
    } catch (err: unknown) {
      setValidationError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError('Dish name cannot be empty.');
      return;
    }

    if (price <= 0) {
      setValidationError('Price in INR (₹) must be greater than zero.');
      return;
    }

    if (prepTimeMinutes < 1) {
      setValidationError('Prep time must be at least 1 minute.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(item.id, {
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        categoryId,
        isVeg,
        isVegan,
        isGlutenFree,
        isSpicy,
        prepTimeMinutes: Number(prepTimeMinutes),
        isAvailable,
        imageUrl: imageUrl.trim() || null,
        allergens: allergens.trim() || null,
      });
      onClose();
    } catch (err: unknown) {
      setValidationError(err instanceof Error ? err.message : 'Failed to update dish.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#14161f] border border-[#272a39] w-full max-w-xl rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#222533]">
          <div>
            <span className="text-[10px] font-mono text-[#ff8533] uppercase">Menu Configuration</span>
            <h3 className="text-lg font-bold text-white tracking-tight">Edit Food Item</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#202330]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {validationError && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Dish Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Price (₹ INR) *</label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white font-mono font-bold rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Prep Time (mins) *</label>
              <input
                type="number"
                min="1"
                value={prepTimeMinutes}
                onChange={(e) => setPrepTimeMinutes(Number(e.target.value))}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Availability Status</label>
              <select
                value={isAvailable ? 'true' : 'false'}
                onChange={(e) => setIsAvailable(e.target.value === 'true')}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
              >
                <option value="true">In Stock (Available)</option>
                <option value="false">Sold Out (86-ed)</option>
              </select>
            </div>
          </div>

          {/* Veg / Non-Veg Indicator */}
          <div className="p-3 rounded-xl bg-[#0e1015] border border-[#202330]">
            <span className="text-neutral-400 block mb-2 font-mono uppercase text-[10px] tracking-wider">
              Dietary Specification
            </span>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="editVegStatus"
                  checked={isVeg === true}
                  onChange={() => setIsVeg(true)}
                  className="accent-emerald-500 w-4 h-4"
                />
                <VegNonVegBadge isVeg={true} size="sm" showLabel />
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="editVegStatus"
                  checked={isVeg === false}
                  onChange={() => setIsVeg(false)}
                  className="accent-rose-500 w-4 h-4"
                />
                <VegNonVegBadge isVeg={false} size="sm" showLabel />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-3 pt-2.5 border-t border-[#1c1f2b]">
              <label className="flex items-center gap-1.5 cursor-pointer text-neutral-300">
                <input
                  type="checkbox"
                  checked={isVegan}
                  onChange={(e) => setIsVegan(e.target.checked)}
                  className="accent-[#ff6200] rounded"
                />
                <span>Vegan</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer text-neutral-300">
                <input
                  type="checkbox"
                  checked={isGlutenFree}
                  onChange={(e) => setIsGlutenFree(e.target.checked)}
                  className="accent-[#ff6200] rounded"
                />
                <span>Gluten-Free</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer text-neutral-300">
                <input
                  type="checkbox"
                  checked={isSpicy}
                  onChange={(e) => setIsSpicy(e.target.checked)}
                  className="accent-[#ff6200] rounded"
                />
                <span>Spicy (Hot)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="text-neutral-400 block mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
            />
          </div>

          <div>
            <label className="text-neutral-400 block mb-1">Allergen Notice</label>
            <input
              type="text"
              value={allergens}
              onChange={(e) => setAllergens(e.target.value)}
              className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
            />
          </div>

          {/* Image Upload & URL */}
          <div className="p-3 rounded-xl bg-[#0e1015] border border-[#202330] space-y-2">
            <span className="text-neutral-400 block font-mono uppercase text-[10px] tracking-wider">
              Food Image
            </span>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1c1f2b] hover:bg-[#282d3d] text-neutral-200 cursor-pointer border border-[#2b3042] transition text-xs">
                <Upload className="w-3.5 h-3.5 text-[#ff6200]" />
                <span>{isUploading ? 'Uploading...' : 'Upload New Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste image URL..."
                className="flex-1 bg-[#14161f] border border-[#272b3b] text-xs text-white rounded-xl px-3 py-1.5 focus:outline-none focus:border-[#ff6200]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#222533]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#1e212d] hover:bg-[#282c3c] text-neutral-300 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-white text-xs font-semibold shadow-glow-orange-sm transition disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
