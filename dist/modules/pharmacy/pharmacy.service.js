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
exports.PharmacyService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const library_1 = require("@prisma/client/runtime/library");
let PharmacyService = class PharmacyService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createMedicine(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.medicine.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Medicine with code ${dto.code} already exists`);
        }
        return this.prisma.medicine.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                genericName: dto.genericName,
                code: dto.code,
                categoryId: dto.categoryId ? BigInt(dto.categoryId) : null,
                manufacturer: dto.manufacturer,
                dosageForm: dto.dosageForm,
                strength: dto.strength,
                unitOfMeasure: dto.unitOfMeasure,
                reorderLevel: dto.reorderLevel ?? 0,
                price: new library_1.Decimal(dto.price),
                costPrice: dto.costPrice !== undefined
                    ? new library_1.Decimal(dto.costPrice)
                    : new library_1.Decimal(0),
                taxRateId: dto.taxRateId ? BigInt(dto.taxRateId) : null,
                isActive: dto.isActive ?? true,
                requiresPrescription: dto.requiresPrescription ?? true,
                isNarcotic: dto.isNarcotic ?? false,
                description: dto.description,
                createdBy: userId,
            },
        });
    }
    async findAllMedicines(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { genericName: { contains: query.search, mode: 'insensitive' } },
                { code: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.medicine.count({ where }),
            this.prisma.medicine.findMany({
                where,
                skip,
                take,
                orderBy: { name: 'asc' },
                include: { batches: { where: { status: 'active' } } },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneMedicine(organizationId, id) {
        const medicine = await this.prisma.medicine.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: { batches: true },
        });
        if (!medicine) {
            throw new common_1.NotFoundException(`Medicine with ID ${id} not found`);
        }
        return medicine;
    }
    async updateMedicine(organizationId, id, dto, userId) {
        const medicine = await this.findOneMedicine(organizationId, id);
        if (dto.code && dto.code !== medicine.code) {
            const existing = await this.prisma.medicine.findFirst({
                where: {
                    organizationId,
                    code: dto.code,
                    deletedAt: null,
                    id: { not: id },
                },
            });
            if (existing) {
                throw new common_1.BadRequestException(`Medicine with code ${dto.code} already exists`);
            }
        }
        return this.prisma.medicine.update({
            where: { id },
            data: {
                name: dto.name,
                genericName: dto.genericName,
                code: dto.code,
                categoryId: dto.categoryId ? BigInt(dto.categoryId) : undefined,
                manufacturer: dto.manufacturer,
                dosageForm: dto.dosageForm,
                strength: dto.strength,
                unitOfMeasure: dto.unitOfMeasure,
                reorderLevel: dto.reorderLevel,
                price: dto.price !== undefined ? new library_1.Decimal(dto.price) : undefined,
                costPrice: dto.costPrice !== undefined ? new library_1.Decimal(dto.costPrice) : undefined,
                taxRateId: dto.taxRateId ? BigInt(dto.taxRateId) : undefined,
                isActive: dto.isActive,
                requiresPrescription: dto.requiresPrescription,
                isNarcotic: dto.isNarcotic,
                description: dto.description,
                updatedBy: userId,
            },
        });
    }
    async addMedicineBatch(organizationId, medicineId, dto) {
        const medicine = await this.prisma.medicine.findFirst({
            where: { id: medicineId, organizationId, deletedAt: null },
        });
        if (!medicine) {
            throw new common_1.NotFoundException(`Medicine with ID ${medicineId} not found`);
        }
        const existing = await this.prisma.medicineBatch.findFirst({
            where: { medicineId, batchNumber: dto.batchNumber },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Batch ${dto.batchNumber} already exists for this medicine`);
        }
        return this.prisma.medicineBatch.create({
            data: {
                medicineId,
                batchNumber: dto.batchNumber,
                expiryDate: new Date(dto.expiryDate),
                manufactureDate: dto.manufactureDate
                    ? new Date(dto.manufactureDate)
                    : null,
                quantity: dto.quantity,
                availableQty: dto.quantity,
                costPrice: dto.costPrice !== undefined
                    ? new library_1.Decimal(dto.costPrice)
                    : medicine.costPrice,
                sellingPrice: dto.sellingPrice !== undefined
                    ? new library_1.Decimal(dto.sellingPrice)
                    : medicine.price,
                supplierId: dto.supplierId ? BigInt(dto.supplierId) : null,
                status: 'active',
            },
        });
    }
    async generateSaleNumber(organizationId) {
        const year = new Date().getFullYear();
        const prefix = `TXN-${year}-`;
        const count = await this.prisma.pharmacySale.count({
            where: { organizationId, saleNumber: { startsWith: prefix } },
        });
        return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
    }
    async createSale(organizationId, dto, userId, branchId) {
        const saleNumber = await this.generateSaleNumber(organizationId);
        return this.prisma.$transaction(async (tx) => {
            let subtotal = new library_1.Decimal(0);
            let taxAmount = new library_1.Decimal(0);
            let discountAmount = new library_1.Decimal(0);
            let totalAmount = new library_1.Decimal(0);
            const itemsToCreate = [];
            for (const item of dto.items) {
                const medId = BigInt(item.medicineId);
                const medicine = await tx.medicine.findFirst({
                    where: { id: medId, organizationId, deletedAt: null },
                });
                if (!medicine) {
                    throw new common_1.NotFoundException(`Medicine ID ${item.medicineId} not found`);
                }
                let batchId = null;
                if (item.batchId) {
                    batchId = BigInt(item.batchId);
                    const batch = await tx.medicineBatch.findUnique({
                        where: { id: batchId },
                    });
                    if (!batch || batch.medicineId !== medId) {
                        throw new common_1.NotFoundException(`Batch ID ${item.batchId} not found for medicine ${item.medicineId}`);
                    }
                    if (batch.availableQty < item.quantity) {
                        throw new common_1.BadRequestException(`Insufficient stock in Batch ${batch.batchNumber} (Available: ${batch.availableQty}, Requested: ${item.quantity})`);
                    }
                    await tx.medicineBatch.update({
                        where: { id: batchId },
                        data: { availableQty: { decrement: item.quantity } },
                    });
                }
                else {
                    const availableBatch = await tx.medicineBatch.findFirst({
                        where: {
                            medicineId: medId,
                            status: 'active',
                            availableQty: { gte: item.quantity },
                        },
                        orderBy: { expiryDate: 'asc' },
                    });
                    if (!availableBatch) {
                        throw new common_1.BadRequestException(`No active batch found with sufficient stock for Medicine: ${medicine.name}`);
                    }
                    batchId = availableBatch.id;
                    await tx.medicineBatch.update({
                        where: { id: batchId },
                        data: { availableQty: { decrement: item.quantity } },
                    });
                }
                const lineSubtotal = new library_1.Decimal(item.quantity).times(item.unitPrice);
                const lineDiscount = item.discount
                    ? new library_1.Decimal(item.discount)
                    : new library_1.Decimal(0);
                const lineTax = item.taxAmount
                    ? new library_1.Decimal(item.taxAmount)
                    : new library_1.Decimal(0);
                const lineTotal = lineSubtotal.minus(lineDiscount).plus(lineTax);
                subtotal = subtotal.plus(lineSubtotal);
                discountAmount = discountAmount.plus(lineDiscount);
                taxAmount = taxAmount.plus(lineTax);
                totalAmount = totalAmount.plus(lineTotal);
                itemsToCreate.push({
                    medicineId: medId,
                    batchId,
                    quantity: item.quantity,
                    unitPrice: new library_1.Decimal(item.unitPrice),
                    discount: lineDiscount,
                    taxAmount: lineTax,
                    totalAmount: lineTotal,
                });
            }
            const sale = await tx.pharmacySale.create({
                data: {
                    organizationId,
                    branchId,
                    saleNumber,
                    patientId: dto.patientId ? BigInt(dto.patientId) : null,
                    prescriptionId: dto.prescriptionId
                        ? BigInt(dto.prescriptionId)
                        : null,
                    subtotal,
                    taxAmount,
                    discountAmount,
                    totalAmount,
                    paymentMethod: dto.paymentMethod || 'cash',
                    status: 'completed',
                    notes: dto.notes,
                    createdBy: userId,
                    items: {
                        create: itemsToCreate,
                    },
                },
                include: {
                    items: true,
                },
            });
            if (dto.prescriptionId) {
                const presId = BigInt(dto.prescriptionId);
                for (const item of dto.items) {
                    const medId = BigInt(item.medicineId);
                    await tx.prescriptionItem.updateMany({
                        where: {
                            prescriptionId: presId,
                            medicineId: medId,
                        },
                        data: {
                            isDispensed: true,
                        },
                    });
                }
            }
            return sale;
        });
    }
};
exports.PharmacyService = PharmacyService;
exports.PharmacyService = PharmacyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PharmacyService);
//# sourceMappingURL=pharmacy.service.js.map