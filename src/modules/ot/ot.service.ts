import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateSurgeryDto, UpdateSurgeryDto } from './dto/create-surgery.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';

@Injectable()
export class OtService {
  constructor(private readonly prisma: PrismaService) {}

  async scheduleSurgery(
    organizationId: bigint,
    dto: CreateSurgeryDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const patientId = BigInt(dto.patientId);
    const surgeonId = BigInt(dto.surgeonId);

    // Verify patient
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, organizationId, deletedAt: null },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);
    }

    // Verify surgeon
    const surgeon = await this.prisma.doctor.findFirst({
      where: { id: surgeonId, organizationId, deletedAt: null },
    });
    if (!surgeon) {
      throw new NotFoundException(
        `Surgeon with Doctor ID ${dto.surgeonId} not found`,
      );
    }

    let anesthetistId: bigint | null = null;
    if (dto.anesthetistId) {
      anesthetistId = BigInt(dto.anesthetistId);
      const anesthetist = await this.prisma.doctor.findFirst({
        where: { id: anesthetistId, organizationId, deletedAt: null },
      });
      if (!anesthetist) {
        throw new NotFoundException(
          `Anesthetist with Doctor ID ${dto.anesthetistId} not found`,
        );
      }
    }

    let admissionId: bigint | null = null;
    if (dto.admissionId) {
      admissionId = BigInt(dto.admissionId);
      const admission = await this.prisma.admission.findFirst({
        where: { id: admissionId, organizationId, deletedAt: null },
      });
      if (!admission) {
        throw new NotFoundException(
          `Admission with ID ${dto.admissionId} not found`,
        );
      }
    }

    return this.prisma.surgery.create({
      data: {
        organizationId,
        branchId,
        patientId,
        admissionId,
        surgeonId,
        anesthetistId,
        surgeryDate: new Date(dto.surgeryDate),
        startTime: dto.startTime,
        endTime: dto.endTime,
        procedureName: dto.procedureName,
        procedureCode: dto.procedureCode,
        operationTheater: dto.operationTheater,
        anesthesiaType: dto.anesthesiaType,
        status: 'scheduled',
        createdBy: userId,
      },
    });
  }

  async updateSurgery(
    organizationId: bigint,
    id: bigint,
    dto: UpdateSurgeryDto,
    userId?: bigint,
  ) {
    const surgery = await this.prisma.surgery.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!surgery) {
      throw new NotFoundException(`Surgery with ID ${id} not found`);
    }

    const data: any = {
      updatedBy: userId,
    };

    if (dto.status) data.status = dto.status;
    if (dto.startTime) data.startTime = dto.startTime;
    if (dto.endTime) data.endTime = dto.endTime;
    if (dto.operationNotes) data.operationNotes = dto.operationNotes;
    if (dto.complications) data.complications = dto.complications;

    return this.prisma.surgery.update({
      where: { id },
      data,
    });
  }

  async findAllSurgeries(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { procedureName: { contains: query.search, mode: 'insensitive' } },
        { procedureCode: { contains: query.search, mode: 'insensitive' } },
        { operationTheater: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.surgery.count({ where }),
      this.prisma.surgery.findMany({
        where,
        skip,
        take,
        orderBy: { surgeryDate: 'desc' },
      }),
    ]);

    // Let's manually resolve relations since Prisma model mapping doesn't have direct relation fields mapped for patient/surgeon in surgeries
    // But wait! We can fetch details manually or return as is. The schema didn't define relations on surgery model, only raw BigInt fields:
    // patientId, surgeonId, anesthetistId, admissionId
    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneSurgery(organizationId: bigint, id: bigint) {
    const surgery = await this.prisma.surgery.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!surgery) {
      throw new NotFoundException(`Surgery with ID ${id} not found`);
    }
    return surgery;
  }
}
