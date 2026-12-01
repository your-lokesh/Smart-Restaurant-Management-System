export interface CreateMenuItemDto {
  name: string;
  description: string;
  price: number; // in INR (₹)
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

export interface UpdateMenuItemDto {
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

export interface MenuFilters {
  categoryId?: string;
  search?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
  icon?: string;
}
