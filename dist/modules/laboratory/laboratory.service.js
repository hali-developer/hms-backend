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
exports.LaboratoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const library_1 = require("@prisma/client/runtime/library");
let LaboratoryService = class LaboratoryService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createCategory(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.labTestCategory.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Lab category with code ${dto.code} already exists`);
        }
        return this.prisma.labTestCategory.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                code: dto.code,
                isActive: dto.isActive ?? true,
                createdBy: userId,
            },
        });
    }
    async findAllCategories(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { code: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.labTestCategory.count({ where }),
            this.prisma.labTestCategory.findMany({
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
    async createLabTest(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.labTestCatalog.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Lab test with code ${dto.code} already exists`);
        }
        let categoryId = null;
        if (dto.categoryId) {
            categoryId = BigInt(dto.categoryId);
            const category = await this.prisma.labTestCategory.findFirst({
                where: { id: categoryId, organizationId, deletedAt: null },
            });
            if (!category) {
                throw new common_1.NotFoundException(`Category with ID ${dto.categoryId} not found`);
            }
        }
        let departmentId = null;
        if (dto.departmentId) {
            departmentId = BigInt(dto.departmentId);
            const department = await this.prisma.department.findFirst({
                where: { id: departmentId, organizationId, deletedAt: null },
            });
            if (!department) {
                throw new common_1.NotFoundException(`Department with ID ${dto.departmentId} not found`);
            }
        }
        const paramsData = dto.parameters.map((p) => ({
            name: p.name,
            code: p.code,
            unit: p.unit,
            normalRangeMale: p.normalRangeMale,
            normalRangeFemale: p.normalRangeFemale,
            normalRangeChild: p.normalRangeChild,
            dataType: p.dataType || 'numeric',
            sortOrder: p.sortOrder || 0,
        }));
        return this.prisma.labTestCatalog.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                code: dto.code,
                categoryId,
                departmentId,
                sampleType: dto.sampleType,
                price: new library_1.Decimal(dto.price),
                turnaroundTime: dto.turnaroundTime,
                description: dto.description,
                instructions: dto.instructions,
                isActive: dto.isActive ?? true,
                createdBy: userId,
                parameters: {
                    create: paramsData,
                },
            },
            include: {
                parameters: true,
            },
        });
    }
    async findAllLabTests(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { code: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.labTestCatalog.count({ where }),
            this.prisma.labTestCatalog.findMany({
                where,
                skip,
                take,
                orderBy: { code: 'asc' },
                include: { parameters: true },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async generateOrderNumber(organizationId) {
        const year = new Date().getFullYear();
        const prefix = `LAB-${year}-`;
        const count = await this.prisma.labOrder.count({
            where: { organizationId, orderNumber: { startsWith: prefix } },
        });
        return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
    }
    async createLabOrder(organizationId, dto, userId, branchId) {
        const patientId = BigInt(dto.patientId);
        const patient = await this.prisma.patient.findFirst({
            where: { id: patientId, organizationId, deletedAt: null },
        });
        if (!patient) {
            throw new common_1.NotFoundException(`Patient with ID ${dto.patientId} not found`);
        }
        let visitId = null;
        if (dto.visitId) {
            visitId = BigInt(dto.visitId);
            const visit = await this.prisma.visit.findFirst({
                where: { id: visitId, organizationId, deletedAt: null },
            });
            if (!visit) {
                throw new common_1.NotFoundException(`Visit with ID ${dto.visitId} not found`);
            }
        }
        let admissionId = null;
        if (dto.admissionId) {
            admissionId = BigInt(dto.admissionId);
            const admission = await this.prisma.admission.findFirst({
                where: { id: admissionId, organizationId, deletedAt: null },
            });
            if (!admission) {
                throw new common_1.NotFoundException(`Admission with ID ${dto.admissionId} not found`);
            }
        }
        const orderNumber = await this.generateOrderNumber(organizationId);
        const testItemsData = [];
        for (const testIdStr of dto.testIds) {
            const tId = BigInt(testIdStr);
            const catalogItem = await this.prisma.labTestCatalog.findFirst({
                where: { id: tId, organizationId, deletedAt: null },
            });
            if (!catalogItem) {
                throw new common_1.NotFoundException(`Lab test catalog item ${testIdStr} not found`);
            }
            testItemsData.push({
                labTestId: tId,
                status: 'pending',
            });
        }
        return this.prisma.labOrder.create({
            data: {
                organizationId,
                branchId,
                patientId,
                visitId,
                admissionId,
                orderedBy: userId || BigInt(0),
                orderNumber,
                priority: dto.priority || 'normal',
                status: 'ordered',
                clinicalInfo: dto.clinicalInfo,
                createdBy: userId,
                items: {
                    create: testItemsData,
                },
            },
            include: {
                items: true,
            },
        });
    }
    async findAllLabOrders(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.orderNumber = { contains: query.search, mode: 'insensitive' };
        }
        const [total, items] = await Promise.all([
            this.prisma.labOrder.count({ where }),
            this.prisma.labOrder.findMany({
                where,
                skip,
                take,
                orderBy: { orderDate: 'desc' },
                include: {
                    patient: true,
                    items: true,
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneLabOrder(organizationId, id) {
        const order = await this.prisma.labOrder.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: {
                patient: true,
                visit: true,
                samples: true,
                items: {
                    include: {
                        results: true,
                    },
                },
            },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Lab order with ID ${id} not found`);
        }
        return order;
    }
    async collectSample(organizationId, orderId, sampleType, userId) {
        const order = await this.prisma.labOrder.findFirst({
            where: { id: orderId, organizationId, deletedAt: null },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Lab order with ID ${orderId} not found`);
        }
        const sampleCount = await this.prisma.labSample.count({
            where: { labOrderId: orderId },
        });
        const sampleNumber = `${order.orderNumber}-SMP-${sampleCount + 1}`;
        return this.prisma.$transaction(async (tx) => {
            const sample = await tx.labSample.create({
                data: {
                    labOrderId: orderId,
                    sampleNumber,
                    sampleType,
                    collectedAt: new Date(),
                    collectedBy: userId,
                    status: 'collected',
                },
            });
            await tx.labOrder.update({
                where: { id: orderId },
                data: { status: 'sample_collected' },
            });
            return sample;
        });
    }
    async recordResults(organizationId, itemId, dto, userId) {
        const orderItem = await this.prisma.labOrderItem.findFirst({
            where: { id: itemId, labOrder: { organizationId, deletedAt: null } },
            include: { labOrder: true },
        });
        if (!orderItem) {
            throw new common_1.NotFoundException(`Lab order item ID ${itemId} not found`);
        }
        const resultsData = dto.results.map((res) => ({
            labOrderItemId: itemId,
            parameterId: BigInt(res.parameterId),
            parameterName: res.parameterName,
            value: res.value,
            unit: res.unit,
            normalRange: res.normalRange,
            isAbnormal: res.isAbnormal ?? false,
            remarks: res.remarks,
            status: 'pending',
        }));
        return this.prisma.$transaction(async (tx) => {
            await tx.labResult.createMany({
                data: resultsData,
            });
            await tx.labOrderItem.update({
                where: { id: itemId },
                data: { status: 'processing' },
            });
            await tx.labOrder.update({
                where: { id: orderItem.labOrderId },
                data: { status: 'processing' },
            });
            return tx.labOrderItem.findUnique({
                where: { id: itemId },
                include: { results: true },
            });
        });
    }
};
exports.LaboratoryService = LaboratoryService;
exports.LaboratoryService = LaboratoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LaboratoryService);
//# sourceMappingURL=laboratory.service.js.map