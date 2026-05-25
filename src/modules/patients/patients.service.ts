import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Prisma } from '@prisma/client';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  private async generateMRN(organizationId: bigint): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `MRN-${year}-`;

    const count = await this.prisma.patient.count({
      where: {
        organizationId,
        mrn: {
          startsWith: prefix,
        },
      },
    });

    return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
  }

  async create(
    organizationId: bigint,
    dto: CreatePatientDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    let mrn = dto.mrn;
    if (!mrn) {
      mrn = await this.generateMRN(organizationId);
    } else {
      // Check duplicate MRN
      const existing = await this.prisma.patient.findFirst({
        where: {
          organizationId,
          mrn,
          deletedAt: null,
        },
      });
      if (existing) {
        throw new BadRequestException(`Patient with MRN ${mrn} already exists`);
      }
    }

    return this.prisma.patient.create({
      data: {
        organizationId,
        branchId,
        mrn,
        firstName: dto.firstName,
        lastName: dto.lastName,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
        gender: dto.gender,
        bloodGroup: dto.bloodGroup,
        email: dto.email,
        phone: dto.phone,
        alternatePhone: dto.alternatePhone,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        country: dto.country,
        postalCode: dto.postalCode,
        emergencyContact: dto.emergencyContact,
        emergencyPhone: dto.emergencyPhone,
        insuranceId: dto.insuranceId,
        insuranceName: dto.insuranceName,
        nationalId: dto.nationalId,
        maritalStatus: dto.maritalStatus,
        occupation: dto.occupation,
        allergies: dto.allergies || Prisma.JsonNull,
        medicalHistory: dto.medicalHistory || Prisma.JsonNull,
        photoUrl: dto.photoUrl,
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
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { mrn: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.patient.count({ where }),
      this.prisma.patient.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: 'desc',
        },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOne(organizationId: bigint, id: bigint) {
    const patient = await this.prisma.patient.findFirst({
      where: {
        id,
        organizationId,
        deletedAt: null,
      },
      include: {
        appointments: {
          orderBy: { appointmentDate: 'desc' },
          take: 5,
        },
        invoices: {
          orderBy: { invoiceDate: 'desc' },
          take: 5,
        },
      },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    return patient;
  }

  async update(
    organizationId: bigint,
    id: bigint,
    dto: UpdatePatientDto,
    userId?: bigint,
  ) {
    const patient = await this.findOne(organizationId, id);

    if (dto.mrn && dto.mrn !== patient.mrn) {
      const existing = await this.prisma.patient.findFirst({
        where: {
          organizationId,
          mrn: dto.mrn,
          deletedAt: null,
          id: { not: id },
        },
      });
      if (existing) {
        throw new BadRequestException(
          `Patient with MRN ${dto.mrn} already exists`,
        );
      }
    }

    return this.prisma.patient.update({
      where: { id },
      data: {
        mrn: dto.mrn,
        firstName: dto.firstName,
        lastName: dto.lastName,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
        gender: dto.gender,
        bloodGroup: dto.bloodGroup,
        email: dto.email,
        phone: dto.phone,
        alternatePhone: dto.alternatePhone,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        country: dto.country,
        postalCode: dto.postalCode,
        emergencyContact: dto.emergencyContact,
        emergencyPhone: dto.emergencyPhone,
        insuranceId: dto.insuranceId,
        insuranceName: dto.insuranceName,
        nationalId: dto.nationalId,
        maritalStatus: dto.maritalStatus,
        occupation: dto.occupation,
        allergies: dto.allergies !== undefined ? dto.allergies : undefined,
        medicalHistory:
          dto.medicalHistory !== undefined ? dto.medicalHistory : undefined,
        photoUrl: dto.photoUrl,
        isActive: dto.isActive,
        updatedBy: userId,
      },
    });
  }

  async remove(organizationId: bigint, id: bigint, userId?: bigint) {
    await this.findOne(organizationId, id);

    // Soft delete
    return this.prisma.patient.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: userId,
      },
    });
  }
}
