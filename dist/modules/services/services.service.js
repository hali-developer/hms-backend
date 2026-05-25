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
exports.ServicesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const library_1 = require("@prisma/client/runtime/library");
let ServicesService = class ServicesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createCategory(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.serviceCategory.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Category with code ${dto.code} already exists`);
        }
        let parentId = null;
        if (dto.parentId) {
            parentId = BigInt(dto.parentId);
            const parent = await this.prisma.serviceCategory.findFirst({
                where: { id: parentId, organizationId, deletedAt: null },
            });
            if (!parent) {
                throw new common_1.NotFoundException(`Parent category with ID ${dto.parentId} not found`);
            }
        }
        return this.prisma.serviceCategory.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                code: dto.code,
                parentId,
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
            this.prisma.serviceCategory.count({ where }),
            this.prisma.serviceCategory.findMany({
                where,
                skip,
                take,
                orderBy: { code: 'asc' },
                include: { parent: true },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneCategory(organizationId, id) {
        const category = await this.prisma.serviceCategory.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: {
                children: { where: { deletedAt: null } },
                services: { where: { deletedAt: null } },
            },
        });
        if (!category) {
            throw new common_1.NotFoundException(`Service category with ID ${id} not found`);
        }
        return category;
    }
    async updateCategory(organizationId, id, dto, userId) {
        const category = await this.findOneCategory(organizationId, id);
        if (dto.code && dto.code !== category.code) {
            const existing = await this.prisma.serviceCategory.findFirst({
                where: {
                    organizationId,
                    code: dto.code,
                    deletedAt: null,
                    id: { not: id },
                },
            });
            if (existing) {
                throw new common_1.BadRequestException(`Category with code ${dto.code} already exists`);
            }
        }
        let parentId = category.parentId;
        if (dto.parentId !== undefined) {
            if (dto.parentId === null || dto.parentId === '') {
                parentId = null;
            }
            else {
                const targetParentId = BigInt(dto.parentId);
                if (targetParentId === id) {
                    throw new common_1.BadRequestException('A category cannot be its own parent');
                }
                const parent = await this.prisma.serviceCategory.findFirst({
                    where: { id: targetParentId, organizationId, deletedAt: null },
                });
                if (!parent) {
                    throw new common_1.NotFoundException(`Parent category with ID ${dto.parentId} not found`);
                }
                parentId = targetParentId;
            }
        }
        return this.prisma.serviceCategory.update({
            where: { id },
            data: {
                name: dto.name,
                code: dto.code,
                parentId,
                isActive: dto.isActive,
                updatedBy: userId,
            },
        });
    }
    async removeCategory(organizationId, id, userId) {
        await this.findOneCategory(organizationId, id);
        const hasChildren = await this.prisma.serviceCategory.findFirst({
            where: { parentId: id, organizationId, deletedAt: null },
        });
        if (hasChildren) {
            throw new common_1.BadRequestException('Cannot delete a category with active sub-categories');
        }
        const hasServices = await this.prisma.service.findFirst({
            where: { categoryId: id, organizationId, deletedAt: null },
        });
        if (hasServices) {
            throw new common_1.BadRequestException('Cannot delete a category containing active services');
        }
        return this.prisma.serviceCategory.update({
            where: { id },
            data: { deletedAt: new Date(), updatedBy: userId },
        });
    }
    async createService(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.service.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Service with code ${dto.code} already exists`);
        }
        let categoryId = null;
        if (dto.categoryId) {
            categoryId = BigInt(dto.categoryId);
            const category = await this.prisma.serviceCategory.findFirst({
                where: { id: categoryId, organizationId, deletedAt: null },
            });
            if (!category) {
                throw new common_1.NotFoundException(`Service category with ID ${dto.categoryId} not found`);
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
        return this.prisma.service.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                code: dto.code,
                categoryId,
                departmentId,
                price: new library_1.Decimal(dto.price),
                taxRateId: dto.taxRateId ? BigInt(dto.taxRateId) : null,
                isActive: dto.isActive ?? true,
                description: dto.description,
                createdBy: userId,
            },
        });
    }
    async findAllServices(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { code: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.service.count({ where }),
            this.prisma.service.findMany({
                where,
                skip,
                take,
                orderBy: { code: 'asc' },
                include: { category: true },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneService(organizationId, id) {
        const service = await this.prisma.service.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: { category: true },
        });
        if (!service) {
            throw new common_1.NotFoundException(`Service with ID ${id} not found`);
        }
        return service;
    }
    async updateService(organizationId, id, dto, userId) {
        const service = await this.findOneService(organizationId, id);
        if (dto.code && dto.code !== service.code) {
            const existing = await this.prisma.service.findFirst({
                where: {
                    organizationId,
                    code: dto.code,
                    deletedAt: null,
                    id: { not: id },
                },
            });
            if (existing) {
                throw new common_1.BadRequestException(`Service with code ${dto.code} already exists`);
            }
        }
        let categoryId = service.categoryId;
        if (dto.categoryId !== undefined) {
            if (dto.categoryId === null || dto.categoryId === '') {
                categoryId = null;
            }
            else {
                const targetCatId = BigInt(dto.categoryId);
                const category = await this.prisma.serviceCategory.findFirst({
                    where: { id: targetCatId, organizationId, deletedAt: null },
                });
                if (!category) {
                    throw new common_1.NotFoundException(`Service category with ID ${dto.categoryId} not found`);
                }
                categoryId = targetCatId;
            }
        }
        let departmentId = service.departmentId;
        if (dto.departmentId !== undefined) {
            if (dto.departmentId === null || dto.departmentId === '') {
                departmentId = null;
            }
            else {
                const targetDeptId = BigInt(dto.departmentId);
                const department = await this.prisma.department.findFirst({
                    where: { id: targetDeptId, organizationId, deletedAt: null },
                });
                if (!department) {
                    throw new common_1.NotFoundException(`Department with ID ${dto.departmentId} not found`);
                }
                departmentId = targetDeptId;
            }
        }
        return this.prisma.service.update({
            where: { id },
            data: {
                name: dto.name,
                code: dto.code,
                categoryId,
                departmentId,
                price: dto.price !== undefined ? new library_1.Decimal(dto.price) : undefined,
                taxRateId: dto.taxRateId ? BigInt(dto.taxRateId) : undefined,
                isActive: dto.isActive,
                description: dto.description,
                updatedBy: userId,
            },
        });
    }
    async removeService(organizationId, id, userId) {
        await this.findOneService(organizationId, id);
        return this.prisma.service.update({
            where: { id },
            data: { deletedAt: new Date(), updatedBy: userId },
        });
    }
};
exports.ServicesService = ServicesService;
exports.ServicesService = ServicesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ServicesService);
//# sourceMappingURL=services.service.js.map