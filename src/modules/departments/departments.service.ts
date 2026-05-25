import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';

@Injectable()
export class DepartmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    organizationId: bigint,
    dto: CreateDepartmentDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    // Check if code is unique within the organization
    const existing = await this.prisma.department.findFirst({
      where: {
        organizationId,
        code: dto.code,
        deletedAt: null,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Department with code ${dto.code} already exists`,
      );
    }

    let parentId: bigint | null = null;
    if (dto.parentId) {
      parentId = BigInt(dto.parentId);
      const parent = await this.prisma.department.findFirst({
        where: { id: parentId, organizationId, deletedAt: null },
      });
      if (!parent) {
        throw new NotFoundException(
          `Parent department with ID ${dto.parentId} not found`,
        );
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

  async findAll(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);

    const where: any = {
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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOne(organizationId: bigint, id: bigint) {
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
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    return department;
  }

  async update(
    organizationId: bigint,
    id: bigint,
    dto: UpdateDepartmentDto,
    userId?: bigint,
  ) {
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
        throw new BadRequestException(
          `Department with code ${dto.code} already exists`,
        );
      }
    }

    let parentId = department.parentId;
    if (dto.parentId !== undefined) {
      if (dto.parentId === null || dto.parentId === '') {
        parentId = null;
      } else {
        const targetParentId = BigInt(dto.parentId);
        if (targetParentId === id) {
          throw new BadRequestException(
            'A department cannot be its own parent',
          );
        }
        const parent = await this.prisma.department.findFirst({
          where: { id: targetParentId, organizationId, deletedAt: null },
        });
        if (!parent) {
          throw new NotFoundException(
            `Parent department with ID ${dto.parentId} not found`,
          );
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

  async remove(organizationId: bigint, id: bigint, userId?: bigint) {
    await this.findOne(organizationId, id);

    // Check if children exist
    const hasChildren = await this.prisma.department.findFirst({
      where: { parentId: id, organizationId, deletedAt: null },
    });

    if (hasChildren) {
      throw new BadRequestException(
        'Cannot delete a department with sub-departments',
      );
    }

    // Check if doctors are associated
    const hasDoctors = await this.prisma.doctor.findFirst({
      where: { departmentId: id, organizationId, deletedAt: null },
    });

    if (hasDoctors) {
      throw new BadRequestException(
        'Cannot delete a department with assigned doctors',
      );
    }

    return this.prisma.department.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: userId,
      },
    });
  }
}
