"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TableService = void 0;
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
class TableService {
    static async getAllTables(filters = {}) {
        const { search, status, section } = filters;
        const where = {};
        if (status) {
            where.status = status;
        }
        if (section) {
            where.section = section;
        }
        if (search) {
            const parsedNum = parseInt(search, 10);
            where.OR = [
                ...(isNaN(parsedNum) ? [] : [{ tableNumber: parsedNum }]),
                { name: { contains: search } },
                { reservationNotes: { contains: search } },
                {
                    assignedWaiter: {
                        OR: [
                            { firstName: { contains: search } },
                            { lastName: { contains: search } },
                            { employeeId: { contains: search } },
                        ],
                    },
                },
            ];
        }
        const tables = await prisma_js_1.default.restaurantTable.findMany({
            where,
            include: {
                assignedWaiter: {
                    select: {
                        id: true,
                        employeeId: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                        position: true,
                    },
                },
            },
            orderBy: { tableNumber: 'asc' },
        });
        return tables;
    }
    static async getTableById(id) {
        const table = await prisma_js_1.default.restaurantTable.findUnique({
            where: { id },
            include: {
                assignedWaiter: {
                    select: {
                        id: true,
                        employeeId: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                        position: true,
                    },
                },
            },
        });
        if (!table) {
            throw { statusCode: 404, message: `Table with ID ${id} not found.` };
        }
        return table;
    }
    static async createTable(dto) {
        // Validation: tableNumber must be a positive integer
        if (!dto.tableNumber || dto.tableNumber <= 0) {
            throw { statusCode: 400, message: 'Table number must be a positive integer greater than zero.' };
        }
        // Validation: capacity must be >= 1
        if (!dto.capacity || dto.capacity < 1) {
            throw { statusCode: 400, message: 'Seating capacity must be at least 1 person.' };
        }
        // Validation: check uniqueness
        const existing = await prisma_js_1.default.restaurantTable.findUnique({
            where: { tableNumber: Number(dto.tableNumber) },
        });
        if (existing) {
            throw { statusCode: 409, message: `Table #${dto.tableNumber} already exists in the dining floor plan.` };
        }
        const created = await prisma_js_1.default.restaurantTable.create({
            data: {
                tableNumber: Number(dto.tableNumber),
                name: dto.name || `Table ${dto.tableNumber}`,
                capacity: Number(dto.capacity),
                status: dto.status || 'AVAILABLE',
                section: dto.section || 'MAIN_DINING',
                shape: dto.shape || 'SQUARE',
                assignedWaiterId: dto.assignedWaiterId || null,
                posX: dto.posX ?? 0,
                posY: dto.posY ?? 0,
            },
            include: {
                assignedWaiter: true,
            },
        });
        return created;
    }
    static async updateTable(id, dto) {
        const table = await prisma_js_1.default.restaurantTable.findUnique({ where: { id } });
        if (!table) {
            throw { statusCode: 404, message: `Table with ID ${id} not found.` };
        }
        // If changing tableNumber, check uniqueness
        if (dto.tableNumber && dto.tableNumber !== table.tableNumber) {
            const conflict = await prisma_js_1.default.restaurantTable.findUnique({
                where: { tableNumber: Number(dto.tableNumber) },
            });
            if (conflict) {
                throw { statusCode: 409, message: `Table #${dto.tableNumber} already exists.` };
            }
        }
        // Auto-manage timing and guests on status change
        const updateData = { ...dto };
        if (dto.status === 'OCCUPIED' && table.status !== 'OCCUPIED' && !dto.occupiedSince) {
            updateData.occupiedSince = new Date();
        }
        else if (dto.status === 'AVAILABLE' && table.status !== 'AVAILABLE') {
            updateData.occupiedSince = null;
            updateData.activeOrderId = null;
            updateData.currentGuestCount = 0;
        }
        else if (dto.status === 'CLEANING') {
            updateData.occupiedSince = null;
            updateData.activeOrderId = null;
            updateData.currentGuestCount = 0;
        }
        if (dto.capacity !== undefined)
            updateData.capacity = Number(dto.capacity);
        if (dto.tableNumber !== undefined)
            updateData.tableNumber = Number(dto.tableNumber);
        if (dto.currentGuestCount !== undefined)
            updateData.currentGuestCount = Number(dto.currentGuestCount);
        const updated = await prisma_js_1.default.restaurantTable.update({
            where: { id },
            data: updateData,
            include: {
                assignedWaiter: true,
            },
        });
        return updated;
    }
    static async deleteTable(id) {
        const table = await prisma_js_1.default.restaurantTable.findUnique({ where: { id } });
        if (!table) {
            throw { statusCode: 404, message: `Table with ID ${id} not found.` };
        }
        // Guard: Prevent deletion of tables with active orders!
        if (table.activeOrderId || (table.status === 'OCCUPIED' && table.currentGuestCount > 0)) {
            throw {
                statusCode: 400,
                message: `Deletion Blocked: Table #${table.tableNumber} currently has an active order (${table.activeOrderId || 'Dine-In In-Progress'}). Settle or transfer the order before deleting this table.`,
            };
        }
        await prisma_js_1.default.restaurantTable.delete({ where: { id } });
        return { success: true, message: `Table #${table.tableNumber} deleted successfully.` };
    }
    static async updateStatus(id, status) {
        return this.updateTable(id, { status });
    }
    static async assignWaiter(id, assignedWaiterId) {
        return this.updateTable(id, { assignedWaiterId });
    }
    static async updatePositions(positions) {
        const updates = positions.map((p) => prisma_js_1.default.restaurantTable.update({
            where: { id: p.id },
            data: { posX: p.posX, posY: p.posY },
        }));
        await prisma_js_1.default.$transaction(updates);
        return { success: true, updatedCount: positions.length };
    }
    static async getTableStats() {
        const tables = await prisma_js_1.default.restaurantTable.findMany();
        const totalTables = tables.length;
        const occupied = tables.filter((t) => t.status === 'OCCUPIED').length;
        const available = tables.filter((t) => t.status === 'AVAILABLE').length;
        const reserved = tables.filter((t) => t.status === 'RESERVED').length;
        const cleaning = tables.filter((t) => t.status === 'CLEANING').length;
        const totalCapacity = tables.reduce((acc, t) => acc + t.capacity, 0);
        const seatedGuests = tables.reduce((acc, t) => acc + t.currentGuestCount, 0);
        const occupancyRate = totalTables > 0 ? Math.round((occupied / totalTables) * 100) : 0;
        return {
            totalTables,
            occupied,
            available,
            reserved,
            cleaning,
            totalCapacity,
            seatedGuests,
            occupancyRate,
        };
    }
}
exports.TableService = TableService;
