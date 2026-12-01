import React, { useState } from 'react';
import { X, Plus, AlertCircle, Upload } from 'lucide-react';
import { Category, CreateMenuItemPayload } from '../../types/menu';
import { VegNonVegBadge } from './VegNonVegBadge';
import { uploadMenuImageApi } from '../../api/menu';

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateMenuItemPayload) => Promise<void>;
  categories: Category[];
  token: string | null;
}

const PRESET_IMAGE_GALLERY = [
  { label: 'Truffle & Kebabs', url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80' },
  { label: 'Tandoori Tikka', url: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80' },
  { label: 'Butter Chicken', url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80' },
  { label: 'Dal Makhani', url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80' },
  { label: 'Dum Biryani', url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80' },
  { label: 'Wood-fired Pizza', url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80' },
  { label: 'Truffle Tagliatelle', url: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281035?auto=format&fit=crop&w=600&q=80' },
  { label: 'Molten Cake Gelato', url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80' },
  { label: 'Artisan Spritz', url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80' },
];

export const AddFoodModal: React.FC<AddFoodModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  categories,
  token,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | ''>(450);
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id || '');
  const [isVeg, setIsVeg] = useState<boolean>(true);
  const [isVegan, setIsVegan] = useState<boolean>(false);
  const [isGlutenFree, setIsGlutenFree] = useState<boolean>(false);
  const [isSpicy, setIsSpicy] = useState<boolean>(false);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState<number>(15);
  const [imageUrl, setImageUrl] = useState<string>(PRESET_IMAGE_GALLERY[0].url);
  const [allergens, setAllergens] = useState<string>('Dairy, Gluten');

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

    if (!name.trim() || name.trim().length < 2) {
      setValidationError('Dish name must be at least 2 characters long.');
      return;
    }

    if (price === '' || Number(price) <= 0) {
      setValidationError('Price in INR (₹) must be greater than zero.');
      return;
    }

    if (!prepTimeMinutes || prepTimeMinutes < 1) {
      setValidationError('Prep time must be at least 1 minute.');
      return;
    }

    if (!categoryId) {
      setValidationError('Please select a food category.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        categoryId,
        isVeg,
        isVegan,
        isGlutenFree,
        isSpicy,
        prepTimeMinutes: Number(prepTimeMinutes),
        isAvailable: true,
        imageUrl: imageUrl.trim() || null,
        allergens: allergens.trim() || null,
      });
      onClose();
    } catch (err: unknown) {
      setValidationError(err instanceof Error ? err.message : 'Failed to add dish to menu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#14161f] border border-[#272a39] w-full max-w-xl rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#222533]">
          <div>
            <span className="text-[10px] font-mono text-[#ff8533] uppercase">Menu Engineering</span>
            <h3 className="text-lg font-bold text-white tracking-tight">Add New Food Item</h3>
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
          {/* Dish Name & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Dish Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Smoked Paneer Tikka Makhani"
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Food Category *</label>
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

          {/* Price (INR) & Prep Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Price in INR (₹) *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-neutral-400">₹</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="450"
                  className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white font-mono font-bold rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:border-[#ff6200]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Preparation Time (minutes) *</label>
              <input
                type="number"
                min="1"
                max="120"
                value={prepTimeMinutes}
                onChange={(e) => setPrepTimeMinutes(Number(e.target.value))}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>
          </div>

          {/* Veg / Non-Veg Indicator Radio */}
          <div className="p-3 rounded-xl bg-[#0e1015] border border-[#202330]">
            <span className="text-neutral-400 block mb-2 font-mono uppercase text-[10px] tracking-wider">
              Dietary Classification *
            </span>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="vegStatus"
                  checked={isVeg === true}
                  onChange={() => setIsVeg(true)}
                  className="accent-emerald-500 w-4 h-4"
                />
                <VegNonVegBadge isVeg={true} size="sm" showLabel />
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="vegStatus"
                  checked={isVeg === false}
                  onChange={() => setIsVeg(false)}
                  className="accent-rose-500 w-4 h-4"
                />
                <VegNonVegBadge isVeg={false} size="sm" showLabel />
              </label>
            </div>

            {/* Sub-dietary toggles */}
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

          {/* Description */}
          <div>
            <label className="text-neutral-400 block mb-1">Culinary Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed appetizing description with key ingredients, spices, and cooking technique..."
              className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
            />
          </div>

          {/* Allergens */}
          <div>
            <label className="text-neutral-400 block mb-1">Allergen Notice (Optional)</label>
            <input
              type="text"
              value={allergens}
              onChange={(e) => setAllergens(e.target.value)}
              placeholder="e.g. Dairy, Nuts, Gluten, Shellfish"
              className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
            />
          </div>

          {/* Food Image Upload & Presets */}
          <div className="p-3.5 rounded-xl bg-[#0e1015] border border-[#202330] space-y-3">
            <span className="text-neutral-400 block font-mono uppercase text-[10px] tracking-wider">
              Food Photography (Upload File or Select Preset)
            </span>

            {/* File Upload Trigger */}
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1c1f2b] hover:bg-[#282d3d] text-neutral-200 cursor-pointer border border-[#2b3042] transition text-xs">
                <Upload className="w-3.5 h-3.5 text-[#ff6200]" />
                <span>{isUploading ? 'Uploading...' : 'Upload Image File'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-neutral-500">Supports PNG, JPG, WebP up to 5MB</span>
            </div>

            {/* Image URL Input */}
            <div>
              <label className="text-[11px] text-neutral-400 block mb-1">Or Image URL</label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full bg-[#14161f] border border-[#272b3b] text-xs text-white rounded-xl px-3 py-1.5 focus:outline-none focus:border-[#ff6200]"
              />
            </div>

            {/* Preset Gallery Picker */}
            <div>
              <span className="text-[10px] text-neutral-400 block mb-1.5 font-mono">1-Click Curated Presets:</span>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-28 overflow-y-auto pr-1">
                {PRESET_IMAGE_GALLERY.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`relative rounded-lg overflow-hidden border p-0.5 transition group ${
                      imageUrl === preset.url ? 'border-[#ff6200] ring-1 ring-[#ff6200]' : 'border-[#222533] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-10 object-cover rounded" />
                    <span className="text-[9px] font-mono text-neutral-300 block truncate mt-0.5">{preset.label}</span>
                  </button>
                ))}
              </div>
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
              <Plus className="w-4 h-4" />
              <span>{isSubmitting ? 'Adding...' : 'Add to Menu'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
