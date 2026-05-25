import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Decimal } from '@prisma/client/runtime/library';
import { Prisma } from '@prisma/client';

@Injectable()
export class DoctorsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    organizationId: bigint,
    dto: CreateDoctorDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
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

    return this.prisma.doctor.create({
      data: {
        organizationId,
        branchId,
        userId: dto.userId ? BigInt(dto.userId) : null,
        employeeId: dto.employeeId ? BigInt(dto.employeeId) : null,
        firstName: dto.firstName,
        lastName: dto.lastName,
        specialization: dto.specialization,
        qualification: dto.qualification,
        licenseNumber: dto.licenseNumber,
        departmentId,
        email: dto.email,
        phone: dto.phone,
        consultationFee:
          dto.consultationFee !== undefined
            ? new Decimal(dto.consultationFee)
            : null,
        followUpFee:
          dto.followUpFee !== undefined ? new Decimal(dto.followUpFee) : null,
        scheduleConfig: dto.scheduleConfig || Prisma.JsonNull,
        isActive: dto.isActive ?? true,
        photoUrl: dto.photoUrl,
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
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { specialization: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.doctor.count({ where }),
      this.prisma.doctor.findMany({
        where,
        skip,
        take,
        orderBy: {
          lastName: 'asc',
        },
        include: {
          department: {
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
    const doctor = await this.prisma.doctor.findFirst({
      where: {
        id,
        organizationId,
        deletedAt: null,
      },
      include: {
        department: true,
        appointments: {
          orderBy: { appointmentDate: 'desc' },
          take: 5,
        },
      },
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }

    return doctor;
  }

  async update(
    organizationId: bigint,
    id: bigint,
    dto: UpdateDoctorDto,
    userId?: bigint,
  ) {
    const doctor = await this.findOne(organizationId, id);

    let departmentId = doctor.departmentId;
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

    return this.prisma.doctor.update({
      where: { id },
      data: {
        userId: dto.userId ? BigInt(dto.userId) : undefined,
        employeeId: dto.employeeId ? BigInt(dto.employeeId) : undefined,
        firstName: dto.firstName,
        lastName: dto.lastName,
        specialization: dto.specialization,
        qualification: dto.qualification,
        licenseNumber: dto.licenseNumber,
        departmentId,
        email: dto.email,
        phone: dto.phone,
        consultationFee:
          dto.consultationFee !== undefined
            ? new Decimal(dto.consultationFee)
            : undefined,
        followUpFee:
          dto.followUpFee !== undefined
            ? new Decimal(dto.followUpFee)
            : undefined,
        scheduleConfig:
          dto.scheduleConfig !== undefined ? dto.scheduleConfig : undefined,
        isActive: dto.isActive,
        photoUrl: dto.photoUrl,
        updatedBy: userId,
      },
    });
  }

  async remove(organizationId: bigint, id: bigint, userId?: bigint) {
    await this.findOne(organizationId, id);

    // Soft delete
    return this.prisma.doctor.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: userId,
      },
    });
  }
}
