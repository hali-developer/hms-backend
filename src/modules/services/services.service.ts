import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateServiceCategoryDto } from './dto/create-service-category.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // SERVICE CATEGORIES
  // ============================================================================

  async createCategory(
    organizationId: bigint,
    dto: CreateServiceCategoryDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.serviceCategory.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Category with code ${dto.code} already exists`,
      );
    }

    let parentId: bigint | null = null;
    if (dto.parentId) {
      parentId = BigInt(dto.parentId);
      const parent = await this.prisma.serviceCategory.findFirst({
        where: { id: parentId, organizationId, deletedAt: null },
      });
      if (!parent) {
        throw new NotFoundException(
          `Parent category with ID ${dto.parentId} not found`,
        );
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

  async findAllCategories(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneCategory(organizationId: bigint, id: bigint) {
    const category = await this.prisma.serviceCategory.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        children: { where: { deletedAt: null } },
        services: { where: { deletedAt: null } },
      },
    });
    if (!category) {
      throw new NotFoundException(`Service category with ID ${id} not found`);
    }
    return category;
  }

  async updateCategory(
    organizationId: bigint,
    id: bigint,
    dto: any,
    userId?: bigint,
  ) {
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
        throw new BadRequestException(
          `Category with code ${dto.code} already exists`,
        );
      }
    }

    let parentId = category.parentId;
    if (dto.parentId !== undefined) {
      if (dto.parentId === null || dto.parentId === '') {
        parentId = null;
      } else {
        const targetParentId = BigInt(dto.parentId);
        if (targetParentId === id) {
          throw new BadRequestException('A category cannot be its own parent');
        }
        const parent = await this.prisma.serviceCategory.findFirst({
          where: { id: targetParentId, organizationId, deletedAt: null },
        });
        if (!parent) {
          throw new NotFoundException(
            `Parent category with ID ${dto.parentId} not found`,
          );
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

  async removeCategory(organizationId: bigint, id: bigint, userId?: bigint) {
    await this.findOneCategory(organizationId, id);

    const hasChildren = await this.prisma.serviceCategory.findFirst({
      where: { parentId: id, organizationId, deletedAt: null },
    });
    if (hasChildren) {
      throw new BadRequestException(
        'Cannot delete a category with active sub-categories',
      );
    }

    const hasServices = await this.prisma.service.findFirst({
      where: { categoryId: id, organizationId, deletedAt: null },
    });
    if (hasServices) {
      throw new BadRequestException(
        'Cannot delete a category containing active services',
      );
    }

    return this.prisma.serviceCategory.update({
      where: { id },
      data: { deletedAt: new Date(), updatedBy: userId },
    });
  }

  // ============================================================================
  // SERVICES
  // ============================================================================

  async createService(
    organizationId: bigint,
    dto: CreateServiceDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.service.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Service with code ${dto.code} already exists`,
      );
    }

    let categoryId: bigint | null = null;
    if (dto.categoryId) {
      categoryId = BigInt(dto.categoryId);
      const category = await this.prisma.serviceCategory.findFirst({
        where: { id: categoryId, organizationId, deletedAt: null },
      });
      if (!category) {
        throw new NotFoundException(
          `Service category with ID ${dto.categoryId} not found`,
        );
      }
    }

    let departmentId: bigint | null = null;
    if (dto.departmentId) {
      departmentId = BigInt(dto.departmentId);
      const department = await this.prisma.department.findFirst({
        where: { id: departmentId, organizationId, deletedAt: null },
      });
      if (!department) {
        throw new NotFoundException(
          `Department with ID ${dto.departmentId} not found`,
        );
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
        price: new Decimal(dto.price),
        taxRateId: dto.taxRateId ? BigInt(dto.taxRateId) : null,
        isActive: dto.isActive ?? true,
        description: dto.description,
        createdBy: userId,
      },
    });
  }

  async findAllServices(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneService(organizationId: bigint, id: bigint) {
    const service = await this.prisma.service.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { category: true },
    });
    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }
    return service;
  }

  async updateService(
    organizationId: bigint,
    id: bigint,
    dto: any,
    userId?: bigint,
  ) {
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
        throw new BadRequestException(
          `Service with code ${dto.code} already exists`,
        );
      }
    }

    let categoryId = service.categoryId;
    if (dto.categoryId !== undefined) {
      if (dto.categoryId === null || dto.categoryId === '') {
        categoryId = null;
      } else {
        const targetCatId = BigInt(dto.categoryId);
        const category = await this.prisma.serviceCategory.findFirst({
          where: { id: targetCatId, organizationId, deletedAt: null },
        });
        if (!category) {
          throw new NotFoundException(
            `Service category with ID ${dto.categoryId} not found`,
          );
        }
        categoryId = targetCatId;
      }
    }

    let departmentId = service.departmentId;
    if (dto.departmentId !== undefined) {
      if (dto.departmentId === null || dto.departmentId === '') {
        departmentId = null;
      } else {
        const targetDeptId = BigInt(dto.departmentId);
        const department = await this.prisma.department.findFirst({
          where: { id: targetDeptId, organizationId, deletedAt: null },
        });
        if (!department) {
          throw new NotFoundException(
            `Department with ID ${dto.departmentId} not found`,
          );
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
        price: dto.price !== undefined ? new Decimal(dto.price) : undefined,
        taxRateId: dto.taxRateId ? BigInt(dto.taxRateId) : undefined,
        isActive: dto.isActive,
        description: dto.description,
        updatedBy: userId,
      },
    });
  }

  async removeService(organizationId: bigint, id: bigint, userId?: bigint) {
    await this.findOneService(organizationId, id);

    return this.prisma.service.update({
      where: { id },
      data: { deletedAt: new Date(), updatedBy: userId },
    });
  }
}
