"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const library_1 = require("@prisma/client/runtime/library");
let InventoryService = class InventoryService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createWarehouse(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.warehouse.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Warehouse with code ${dto.code} already exists`);
        }
        return this.prisma.warehouse.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                code: dto.code,
                address: dto.address,
                isActive: dto.isActive ?? true,
                createdBy: userId,
            },
        });
    }
    async findAllWarehouses(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { code: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.warehouse.count({ where }),
            this.prisma.warehouse.findMany({
                where,
                skip,
                take,
                orderBy: { code: 'asc' },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async createInventoryItem(organizationId, dto, userId, branchId) {
        const warehouseId = BigInt(dto.warehouseId);
        const warehouse = await this.prisma.warehouse.findFirst({
            where: { id: warehouseId, organizationId, deletedAt: null },
        });
        if (!warehouse) {
            throw new common_1.NotFoundException(`Warehouse with ID ${dto.warehouseId} not found`);
        }
        const existing = await this.prisma.inventoryItem.findFirst({
            where: { warehouseId, itemCode: dto.itemCode, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Item with code ${dto.itemCode} already exists in warehouse ${warehouse.name}`);
        }
        return this.prisma.inventoryItem.create({
            data: {
                organizationId,
                branchId,
                warehouseId,
                itemName: dto.itemName,
                itemCode: dto.itemCode,
                reorderLevel: dto.reorderLevel ?? 0,
                unitOfMeasure: dto.unitOfMeasure,
                costPrice: dto.costPrice ? new library_1.Decimal(dto.costPrice) : new library_1.Decimal(0),
                quantity: 0,
                isActive: true,
                createdBy: userId,
            },
        });
    }
    async findInventoryItems(organizationId, warehouseId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, warehouseId, deletedAt: null };
        if (query.search) {
            where.OR = [
                { itemName: { contains: query.search, mode: 'insensitive' } },
                { itemCode: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.inventoryItem.count({ where }),
            this.prisma.inventoryItem.findMany({
                where,
                skip,
                take,
                orderBy: { itemName: 'asc' },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async recordMovement(organizationId, dto, userId, branchId) {
        const itemId = BigInt(dto.inventoryItemId);
        const item = await this.prisma.inventoryItem.findFirst({
            where: { id: itemId, organizationId, deletedAt: null },
        });
        if (!item) {
            throw new common_1.NotFoundException(`Inventory item ID ${dto.inventoryItemId} not found`);
        }
        let qtyChange = dto.quantity;
        if (dto.movementType === 'out') {
            qtyChange = -dto.quantity;
        }
        else if (dto.movementType === 'adjustment') {
            qtyChange = dto.quantity;
        }
        if (dto.movementType === 'out' && item.quantity < dto.quantity) {
            throw new common_1.BadRequestException(`Insufficient stock for item ${item.itemName} (Available: ${item.quantity}, Requested: ${dto.quantity})`);
        }
        return this.prisma.$transaction(async (tx) => {
            const movement = await tx.inventoryMovement.create({
                data: {
                    organizationId,
                    branchId,
                    inventoryItemId: itemId,
                    movementType: dto.movementType,
                    quantity: dto.quantity,
                    reference: dto.reference,
                    sourceModule: dto.sourceModule,
                    sourceId: dto.sourceId,
                    notes: dto.notes,
                    createdBy: userId,
                },
            });
            await tx.inventoryItem.update({
                where: { id: itemId },
                data: {
                    quantity: {
                        increment: qtyChange,
                    },
                },
            });
            return movement;
        });
    }
    async createVendor(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.vendor.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Vendor with code ${dto.code} already exists`);
        }
        return this.prisma.vendor.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                code: dto.code,
                contactPerson: dto.contactPerson,
                email: dto.email,
                phone: dto.phone,
                address: dto.address,
                city: dto.city,
                state: dto.state,
                country: dto.country,
                taxId: dto.taxId,
                paymentTerms: dto.paymentTerms,
                isActive: dto.isActive ?? true,
                createdBy: userId,
            },
        });
    }
    async findAllVendors(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { code: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.vendor.count({ where }),
            this.prisma.vendor.findMany({
                where,
                skip,
                take,
                orderBy: { name: 'asc' },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async generatePONumber(organizationId) {
        const year = new Date().getFullYear();
        const prefix = `PO-${year}-`;
        const count = await this.prisma.purchaseOrder.count({
            where: { organizationId, orderNumber: { startsWith: prefix } },
        });
        return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
    }
    async createPurchaseOrder(organizationId, dto, userId, branchId) {
        const vendorId = BigInt(dto.vendorId);
        const vendor = await this.prisma.vendor.findFirst({
            where: { id: vendorId, organizationId, deletedAt: null },
        });
        if (!vendor) {
            throw new common_1.NotFoundException(`Vendor with ID ${dto.vendorId} not found`);
        }
        const orderNumber = await this.generatePONumber(organizationId);
        let subtotal = new library_1.Decimal(0);
        let taxAmount = new library_1.Decimal(0);
        let totalAmount = new library_1.Decimal(0);
        const itemsData = dto.items.map((item) => {
            const lineTax = item.taxAmount
                ? new library_1.Decimal(item.taxAmount)
                : new library_1.Decimal(0);
            const lineSubtotal = new library_1.Decimal(item.quantity).times(item.unitPrice);
            const lineTotal = lineSubtotal.plus(lineTax);
            subtotal = subtotal.plus(lineSubtotal);
            taxAmount = taxAmount.plus(lineTax);
            totalAmount = totalAmount.plus(lineTotal);
            return {
                itemName: item.itemName,
                itemCode: item.itemCode,
                quantity: item.quantity,
                unitPrice: new library_1.Decimal(item.unitPrice),
                taxAmount: lineTax,
                totalAmount: lineTotal,
            };
        });
        return this.prisma.purchaseOrder.create({
            data: {
                organizationId,
                branchId,
                orderNumber,
                orderDate: new Date(),
                vendorId,
                status: 'approved',
                subtotal,
                taxAmount,
                totalAmount,
                expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
                notes: dto.notes,
                createdBy: userId,
                items: {
                    create: itemsData,
                },
            },
            include: {
                items: true,
            },
        });
    }
    async receivePurchaseOrder(organizationId, poId, dto, userId) {
        const po = await this.prisma.purchaseOrder.findFirst({
            where: { id: poId, organizationId, deletedAt: null },
            include: { items: true },
        });
        if (!po) {
            throw new common_1.NotFoundException(`Purchase Order with ID ${poId} not found`);
        }
        return this.prisma.$transaction(async (tx) => {
            let allReceived = true;
            for (const itemDto of dto.items) {
                const itemId = BigInt(itemDto.itemId);
                const poItem = po.items.find((x) => x.id === itemId);
                if (!poItem) {
                    throw new common_1.NotFoundException(`PO Item with ID ${itemDto.itemId} not found on this PO`);
                }
                const newReceivedQty = poItem.receivedQty + itemDto.receivedQty;
                if (newReceivedQty > poItem.quantity) {
                    throw new common_1.BadRequestException(`Received quantity (${newReceivedQty}) exceeds ordered quantity (${poItem.quantity}) for item ${poItem.itemName}`);
                }
                if (newReceivedQty < poItem.quantity) {
                    allReceived = false;
                }
                await tx.purchaseOrderItem.update({
                    where: { id: itemId },
                    data: { receivedQty: newReceivedQty },
                });
                if (poItem.itemCode) {
                    const warehouseId = BigInt(itemDto.warehouseId);
                    let invItem = await tx.inventoryItem.findFirst({
                        where: { warehouseId, itemCode: poItem.itemCode, deletedAt: null },
                    });
                    if (!invItem) {
                        invItem = await tx.inventoryItem.create({
                            data: {
                                organizationId,
                                branchId: po.branchId,
                                warehouseId,
                                itemName: poItem.itemName,
                                itemCode: poItem.itemCode,
                                quantity: 0,
                                costPrice: poItem.unitPrice,
                                createdBy: userId,
                            },
                        });
                    }
                    await tx.inventoryMovement.create({
                        data: {
                            organizationId,
                            branchId: po.branchId,
                            inventoryItemId: invItem.id,
                            movementType: 'in',
                            quantity: itemDto.receivedQty,
                            reference: po.orderNumber,
                            sourceModule: 'purchase',
                            sourceId: po.id.toString(),
                            notes: `Received from PO ${po.orderNumber}`,
                            createdBy: userId,
                        },
                    });
                    await tx.inventoryItem.update({
                        where: { id: invItem.id },
                        data: {
                            quantity: { increment: itemDto.receivedQty },
                        },
                    });
                }
            }
            const status = allReceived ? 'received' : 'partial';
            return tx.purchaseOrder.update({
                where: { id: poId },
                data: {
                    status,
                    receivedDate: new Date(),
                    updatedBy: userId,
                },
                include: {
                    items: true,
                },
            });
        });
    }
    async findAllPurchaseOrders(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.orderNumber = { contains: query.search, mode: 'insensitive' };
        }
        const [total, items] = await Promise.all([
            this.prisma.purchaseOrder.count({ where }),
            this.prisma.purchaseOrder.findMany({
                where,
                skip,
                take,
                orderBy: { orderDate: 'desc' },
                include: {
                    vendor: true,
                    items: true,
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOnePurchaseOrder(organizationId, id) {
        const po = await this.prisma.purchaseOrder.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: {
                vendor: true,
                items: true,
            },
        });
        if (!po) {
            throw new common_1.NotFoundException(`Purchase Order with ID ${id} not found`);
        }
        return po;
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map