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
exports.DepartmentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
let DepartmentsService = class DepartmentsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.department.findFirst({
            where: {
                organizationId,
                code: dto.code,
                deletedAt: null,
            },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Department with code ${dto.code} already exists`);
        }
        let parentId = null;
        if (dto.parentId) {
            parentId = BigInt(dto.parentId);
            const parent = await this.prisma.department.findFirst({
                where: { id: parentId, organizationId, deletedAt: null },
            });
            if (!parent) {
                throw new common_1.NotFoundException(`Parent department with ID ${dto.parentId} not found`);
            }
        }
        return this.prisma.department.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                code: dto.code,
                parentId,
                headOfDeptId: dto.headOfDeptId ? BigInt(dto.headOfDeptId) : null,
                description: dto.description,
                isActive: dto.isActive ?? true,
                createdBy: userId,
            },
        });
    }
    async findAll(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = {
            organizationId,
            deletedAt: null,
        };
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { code: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.department.count({ where }),
            this.prisma.department.findMany({
                where,
                skip,
                take,
                orderBy: {
                    name: 'asc',
                },
                include: {
                    parent: {
                        select: {
                            name: true,
                            code: true,
                        },
                    },
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOne(organizationId, id) {
        const department = await this.prisma.department.findFirst({
            where: {
                id,
                organizationId,
                deletedAt: null,
            },
            include: {
                parent: true,
                children: {
                    where: { deletedAt: null },
                },
                doctors: {
                    where: { isActive: true, deletedAt: null },
                },
            },
        });
        if (!department) {
            throw new common_1.NotFoundException(`Department with ID ${id} not found`);
        }
        return department;
    }
    async update(organizationId, id, dto, userId) {
        const department = await this.findOne(organizationId, id);
        if (dto.code && dto.code !== department.code) {
            const existing = await this.prisma.department.findFirst({
                where: {
                    organizationId,
                    code: dto.code,
                    deletedAt: null,
                    id: { not: id },
                },
            });
            if (existing) {
                throw new common_1.BadRequestException(`Department with code ${dto.code} already exists`);
            }
        }
        let parentId = department.parentId;
        if (dto.parentId !== undefined) {
            if (dto.parentId === null || dto.parentId === '') {
                parentId = null;
            }
            else {
                const targetParentId = BigInt(dto.parentId);
                if (targetParentId === id) {
                    throw new common_1.BadRequestException('A department cannot be its own parent');
                }
                const parent = await this.prisma.department.findFirst({
                    where: { id: targetParentId, organizationId, deletedAt: null },
                });
                if (!parent) {
                    throw new common_1.NotFoundException(`Parent department with ID ${dto.parentId} not found`);
                }
                parentId = targetParentId;
            }
        }
        return this.prisma.department.update({
            where: { id },
            data: {
                name: dto.name,
                code: dto.code,
                parentId,
                headOfDeptId: dto.headOfDeptId ? BigInt(dto.headOfDeptId) : null,
                description: dto.description,
                isActive: dto.isActive,
                updatedBy: userId,
            },
        });
    }
    async remove(organizationId, id, userId) {
        await this.findOne(organizationId, id);
        const hasChildren = await this.prisma.department.findFirst({
            where: { parentId: id, organizationId, deletedAt: null },
        });
        if (hasChildren) {
            throw new common_1.BadRequestException('Cannot delete a department with sub-departments');
        }
        const hasDoctors = await this.prisma.doctor.findFirst({
            where: { departmentId: id, organizationId, deletedAt: null },
        });
        if (hasDoctors) {
            throw new common_1.BadRequestException('Cannot delete a department with assigned doctors');
        }
        return this.prisma.department.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                updatedBy: userId,
            },
        });
    }
};
exports.DepartmentsService = DepartmentsService;
exports.DepartmentsService = DepartmentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DepartmentsService);
//# sourceMappingURL=departments.service.js.map