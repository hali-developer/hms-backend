import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';

@Injectable()
export class AclService {
  constructor(private readonly prisma: PrismaService) {}

  async createRole(
    organizationId: bigint,
    dto: CreateRoleDto,
    userId?: bigint,
  ) {
    const existing = await this.prisma.role.findFirst({
      where: {
        organizationId,
        code: dto.code,
        deletedAt: null,
      },
    });

    if (existing) {
      throw new ConflictException(`Role with code ${dto.code} already exists`);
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

  async getRoles(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getRole(organizationId: bigint, id: bigint) {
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
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    return role;
  }

  async updateRole(
    organizationId: bigint,
    id: bigint,
    dto: Partial<CreateRoleDto>,
    userId?: bigint,
  ) {
    await this.getRole(organizationId, id); // check exists

    return this.prisma.role.update({
      where: { id },
      data: {
        ...dto,
        updatedBy: userId,
      },
    });
  }

  async createPermission(dto: CreatePermissionDto) {
    const existing = await this.prisma.permission.findFirst({
      where: {
        code: dto.code,
      },
    });

    if (existing) {
      throw new ConflictException(
        `Permission with code ${dto.code} already exists`,
      );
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

  async getPermissions(query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async assignPermissionsToRole(
    organizationId: bigint,
    roleId: bigint,
    dto: AssignPermissionsDto,
  ) {
    await this.getRole(organizationId, roleId); // validation

    // Remove existing assignments
    await this.prisma.rolePermission.deleteMany({
      where: {
        roleId,
      },
    });

    // Add new assignments
    const data = dto.permissionIds.map((permId) => ({
      roleId,
      permissionId: BigInt(permId),
    }));

    await this.prisma.rolePermission.createMany({
      data,
    });

    return { success: true, message: 'Permissions assigned successfully' };
  }

  async assignRoleToUser(
    organizationId: bigint,
    userId: bigint,
    dto: AssignRoleDto,
  ) {
    // Validate role exists for this organization
    const roleId = BigInt(dto.roleId);
    await this.getRole(organizationId, roleId);

    const branchId = dto.branchId ? BigInt(dto.branchId) : null;

    // Upsert assignment
    await this.prisma.userRole.upsert({
      where: {
        userId_roleId_branchId: {
          userId,
          roleId,
          branchId: branchId as any,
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

  async getUserRoles(organizationId: bigint, userId: bigint) {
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

  async getUserPermissions(userId: bigint): Promise<string[]> {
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

    const permissions = new Set<string>();
    for (const userRole of userRoles) {
      for (const rolePerm of userRole.role.rolePermissions) {
        if (rolePerm.permission.isActive) {
          permissions.add(rolePerm.permission.code);
        }
      }
    }

    return Array.from(permissions);
  }
}
