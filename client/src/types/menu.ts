export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  displayOrder: number;
  isActive: boolean;
  _count?: { items: number };
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // in INR (₹)
  categoryId: string;
  category: Category;
  isVeg: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isSpicy: boolean;
  prepTimeMinutes: number;
  isAvailable: boolean;
  imageUrl: string | null;
  calories: number | null;
  allergens: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuStats {
  totalItems: number;
  vegCount: number;
  nonVegCount: number;
  availableCount: number;
  outOfStockCount: number;
  averagePriceINR: number;
  totalCategories: number;
}

export interface CreateMenuItemPayload {
  name: string;
  description: string;
  price: number;
  categoryId: string;
  isVeg: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
  isSpicy?: boolean;
  prepTimeMinutes: number;
  isAvailable?: boolean;
  imageUrl?: string | null;
  calories?: number | null;
  allergens?: string | null;
}

export interface UpdateMenuItemPayload {
  name?: string;
  description?: string;
  price?: number;
  categoryId?: string;
  isVeg?: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
  isSpicy?: boolean;
  prepTimeMinutes?: number;
  isAvailable?: boolean;
  imageUrl?: string | null;
  calories?: number | null;
  allergens?: string | null;
}
