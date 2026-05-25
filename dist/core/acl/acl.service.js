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
exports.AclService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
let AclService = class AclService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createRole(organizationId, dto, userId) {
        const existing = await this.prisma.role.findFirst({
            where: {
                organizationId,
                code: dto.code,
                deletedAt: null,
            },
        });
        if (existing) {
            throw new common_1.ConflictException(`Role with code ${dto.code} already exists`);
        }
        return this.prisma.role.create({
            data: {
                organizationId,
                name: dto.name,
                code: dto.code,
                description: dto.description,
                createdBy: userId,
            },
        });
    }
    async getRoles(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = {
            organizationId,
            deletedAt: null,
        };
        const [total, items] = await Promise.all([
            this.prisma.role.count({ where }),
            this.prisma.role.findMany({
                where,
                skip,
                take,
                orderBy: {
                    [query.sortBy || 'createdAt']: query.sortOrder || 'desc',
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async getRole(organizationId, id) {
        const role = await this.prisma.role.findFirst({
            where: {
                id,
                organizationId,
                deletedAt: null,
            },
            include: {
                rolePermissions: {
                    include: {
                        permission: true,
                    },
                },
            },
        });
        if (!role) {
            throw new common_1.NotFoundException(`Role with ID ${id} not found`);
        }
        return role;
    }
    async updateRole(organizationId, id, dto, userId) {
        await this.getRole(organizationId, id);
        return this.prisma.role.update({
            where: { id },
            data: {
                ...dto,
                updatedBy: userId,
            },
        });
    }
    async createPermission(dto) {
        const existing = await this.prisma.permission.findFirst({
            where: {
                code: dto.code,
            },
        });
        if (existing) {
            throw new common_1.ConflictException(`Permission with code ${dto.code} already exists`);
        }
        return this.prisma.permission.create({
            data: {
                module: dto.module,
                action: dto.action,
                code: dto.code,
                description: dto.description,
            },
        });
    }
    async getPermissions(query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const [total, items] = await Promise.all([
            this.prisma.permission.count(),
            this.prisma.permission.findMany({
                skip,
                take,
                orderBy: {
                    code: 'asc',
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async assignPermissionsToRole(organizationId, roleId, dto) {
        await this.getRole(organizationId, roleId);
        await this.prisma.rolePermission.deleteMany({
            where: {
                roleId,
            },
        });
        const data = dto.permissionIds.map((permId) => ({
            roleId,
            permissionId: BigInt(permId),
        }));
        await this.prisma.rolePermission.createMany({
            data,
        });
        return { success: true, message: 'Permissions assigned successfully' };
    }
    async assignRoleToUser(organizationId, userId, dto) {
        const roleId = BigInt(dto.roleId);
        await this.getRole(organizationId, roleId);
        const branchId = dto.branchId ? BigInt(dto.branchId) : null;
        await this.prisma.userRole.upsert({
            where: {
                userId_roleId_branchId: {
                    userId,
                    roleId,
                    branchId: branchId,
                },
            },
            create: {
                userId,
                roleId,
                branchId,
            },
            update: {},
        });
        return { success: true, message: 'Role assigned to user successfully' };
    }
    async getUserRoles(organizationId, userId) {
        return this.prisma.userRole.findMany({
            where: {
                userId,
                role: {
                    organizationId,
                    deletedAt: null,
                },
            },
            include: {
                role: true,
            },
        });
    }
    async getUserPermissions(userId) {
        const userRoles = await this.prisma.userRole.findMany({
            where: {
                userId,
                role: {
                    isActive: true,
                    deletedAt: null,
                },
            },
            include: {
                role: {
                    include: {
                        rolePermissions: {
                            include: {
                                permission: {
                                    select: {
                                        code: true,
                                        isActive: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        const permissions = new Set();
        for (const userRole of userRoles) {
            for (const rolePerm of userRole.role.rolePermissions) {
                if (rolePerm.permission.isActive) {
                    permissions.add(rolePerm.permission.code);
                }
            }
        }
        return Array.from(permissions);
    }
};
exports.AclService = AclService;
exports.AclService = AclService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AclService);
//# sourceMappingURL=acl.service.js.map