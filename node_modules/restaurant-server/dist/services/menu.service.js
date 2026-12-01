"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuService = void 0;
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
class MenuService {
    static async getAllCategories() {
        return prisma_js_1.default.category.findMany({
            where: { isActive: true },
            include: {
                _count: {
                    select: { items: true },
                },
            },
            orderBy: { displayOrder: 'asc' },
        });
    }
    static async createCategory(dto) {
        if (!dto.name || dto.name.trim().length < 2) {
            throw { statusCode: 400, message: 'Category name must be at least 2 characters long.' };
        }
        const slug = dto.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
        const existing = await prisma_js_1.default.category.findFirst({
            where: {
                OR: [{ name: dto.name.trim() }, { slug }],
            },
        });
        if (existing) {
            throw { statusCode: 409, message: `Category '${dto.name}' already exists.` };
        }
        return prisma_js_1.default.category.create({
            data: {
                name: dto.name.trim(),
                slug,
                description: dto.description || null,
                icon: dto.icon || 'utensils',
            },
        });
    }
    static async getMenuItems(filters = {}) {
        const { categoryId, search, isVeg, isAvailable } = filters;
        const where = {};
        if (categoryId && categoryId !== 'ALL') {
            where.categoryId = categoryId;
        }
        if (isVeg !== undefined) {
            where.isVeg = isVeg;
        }
        if (isAvailable !== undefined) {
            where.isAvailable = isAvailable;
        }
        if (search && search.trim()) {
            const q = search.trim();
            where.OR = [
                { name: { contains: q } },
                { description: { contains: q } },
                { allergens: { contains: q } },
                { category: { name: { contains: q } } },
            ];
        }
        return prisma_js_1.default.menuItem.findMany({
            where,
            include: {
                category: true,
            },
            orderBy: [{ category: { displayOrder: 'asc' } }, { displayOrder: 'asc' }, { name: 'asc' }],
        });
    }
    static async getMenuItemById(id) {
        const item = await prisma_js_1.default.menuItem.findUnique({
            where: { id },
            include: { category: true },
        });
        if (!item) {
            throw { statusCode: 404, message: `Menu item with ID ${id} not found.` };
        }
        return item;
    }
    static async createMenuItem(dto) {
        // Validations
        if (!dto.name || dto.name.trim().length < 2) {
            throw { statusCode: 400, message: 'Dish name is required (minimum 2 characters).' };
        }
        if (dto.price === undefined || dto.price <= 0) {
            throw { statusCode: 400, message: 'Price in INR (₹) must be greater than zero.' };
        }
        if (!dto.prepTimeMinutes || dto.prepTimeMinutes < 1) {
            throw { statusCode: 400, message: 'Preparation time must be at least 1 minute.' };
        }
        if (!dto.categoryId) {
            throw { statusCode: 400, message: 'Please select a valid food category.' };
        }
        // Verify category exists
        const category = await prisma_js_1.default.category.findUnique({ where: { id: dto.categoryId } });
        if (!category) {
            throw { statusCode: 404, message: 'Selected food category does not exist.' };
        }
        return prisma_js_1.default.menuItem.create({
            data: {
                name: dto.name.trim(),
                description: dto.description ? dto.description.trim() : '',
                price: Number(dto.price),
                categoryId: dto.categoryId,
                isVeg: Boolean(dto.isVeg),
                isVegan: Boolean(dto.isVegan),
                isGlutenFree: Boolean(dto.isGlutenFree),
                isSpicy: Boolean(dto.isSpicy),
                prepTimeMinutes: Number(dto.prepTimeMinutes),
                isAvailable: dto.isAvailable !== undefined ? Boolean(dto.isAvailable) : true,
                imageUrl: dto.imageUrl || null,
                calories: dto.calories ? Number(dto.calories) : null,
                allergens: dto.allergens ? dto.allergens.trim() : null,
            },
            include: { category: true },
        });
    }
    static async updateMenuItem(id, dto) {
        const item = await prisma_js_1.default.menuItem.findUnique({ where: { id } });
        if (!item) {
            throw { statusCode: 404, message: `Menu item with ID ${id} not found.` };
        }
        if (dto.price !== undefined && dto.price <= 0) {
            throw { statusCode: 400, message: 'Price in INR (₹) must be greater than zero.' };
        }
        if (dto.prepTimeMinutes !== undefined && dto.prepTimeMinutes < 1) {
            throw { statusCode: 400, message: 'Preparation time must be at least 1 minute.' };
        }
        if (dto.categoryId) {
            const category = await prisma_js_1.default.category.findUnique({ where: { id: dto.categoryId } });
            if (!category) {
                throw { statusCode: 404, message: 'Selected food category does not exist.' };
            }
        }
        return prisma_js_1.default.menuItem.update({
            where: { id },
            data: {
                ...(dto.name ? { name: dto.name.trim() } : {}),
                ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
                ...(dto.price !== undefined ? { price: Number(dto.price) } : {}),
                ...(dto.categoryId ? { categoryId: dto.categoryId } : {}),
                ...(dto.isVeg !== undefined ? { isVeg: Boolean(dto.isVeg) } : {}),
                ...(dto.isVegan !== undefined ? { isVegan: Boolean(dto.isVegan) } : {}),
                ...(dto.isGlutenFree !== undefined ? { isGlutenFree: Boolean(dto.isGlutenFree) } : {}),
                ...(dto.isSpicy !== undefined ? { isSpicy: Boolean(dto.isSpicy) } : {}),
                ...(dto.prepTimeMinutes !== undefined ? { prepTimeMinutes: Number(dto.prepTimeMinutes) } : {}),
                ...(dto.isAvailable !== undefined ? { isAvailable: Boolean(dto.isAvailable) } : {}),
                ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
                ...(dto.calories !== undefined ? { calories: dto.calories ? Number(dto.calories) : null } : {}),
                ...(dto.allergens !== undefined ? { allergens: dto.allergens ? dto.allergens.trim() : null } : {}),
            },
            include: { category: true },
        });
    }
    static async deleteMenuItem(id) {
        const item = await prisma_js_1.default.menuItem.findUnique({ where: { id } });
        if (!item) {
            throw { statusCode: 404, message: `Menu item with ID ${id} not found.` };
        }
        await prisma_js_1.default.menuItem.delete({ where: { id } });
        return { success: true, message: `Dish '${item.name}' removed from menu.` };
    }
    static async toggleAvailability(id) {
        const item = await prisma_js_1.default.menuItem.findUnique({ where: { id } });
        if (!item) {
            throw { statusCode: 404, message: `Menu item with ID ${id} not found.` };
        }
        const updated = await prisma_js_1.default.menuItem.update({
            where: { id },
            data: { isAvailable: !item.isAvailable },
            include: { category: true },
        });
        return {
            success: true,
            isAvailable: updated.isAvailable,
            message: `${updated.name} is now marked ${updated.isAvailable ? 'IN STOCK' : 'OUT OF STOCK (86-ed)'}.`,
            data: updated,
        };
    }
    static async getMenuStats() {
        const items = await prisma_js_1.default.menuItem.findMany();
        const categoriesCount = await prisma_js_1.default.category.count({ where: { isActive: true } });
        const totalItems = items.length;
        const vegCount = items.filter((i) => i.isVeg).length;
        const nonVegCount = totalItems - vegCount;
        const availableCount = items.filter((i) => i.isAvailable).length;
        const outOfStockCount = totalItems - availableCount;
        const totalPrice = items.reduce((acc, i) => acc + i.price, 0);
        const averagePriceINR = totalItems > 0 ? Math.round(totalPrice / totalItems) : 0;
        return {
            totalItems,
            vegCount,
            nonVegCount,
            availableCount,
            outOfStockCount,
            averagePriceINR,
            totalCategories: categoriesCount,
        };
    }
}
exports.MenuService = MenuService;
