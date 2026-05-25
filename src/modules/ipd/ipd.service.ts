import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import {
  CreateAdmissionDto,
  DischargeAdmissionDto,
} from './dto/create-admission.dto';
import { CreateNursingNoteDto } from './dto/nursing-note.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';

@Injectable()
export class IpdService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // ADMISSIONS
  // ============================================================================

  private async generateAdmissionNumber(
    organizationId: bigint,
  ): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `IPD-${year}-`;
    const count = await this.prisma.admission.count({
      where: { organizationId, admissionNumber: { startsWith: prefix } },
    });
    return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
  }

  async createAdmission(
    organizationId: bigint,
    dto: CreateAdmissionDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const patientId = BigInt(dto.patientId);

    // Verify patient
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, organizationId, deletedAt: null },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);
    }

    let bedId: bigint | null = null;
    if (dto.bedId) {
      bedId = BigInt(dto.bedId);
      const bed = await this.prisma.bed.findFirst({
        where: { id: bedId, organizationId, deletedAt: null },
      });
      if (!bed) {
        throw new NotFoundException(`Bed with ID ${dto.bedId} not found`);
      }
      if (bed.status !== 'available') {
        throw new BadRequestException(
          `Bed ${bed.bedNumber} is not available (Current status: ${bed.status})`,
        );
      }
    }

    let doctorId: bigint | null = null;
    if (dto.attendingDoctorId) {
      doctorId = BigInt(dto.attendingDoctorId);
      const doctor = await this.prisma.doctor.findFirst({
        where: { id: doctorId, organizationId, deletedAt: null },
      });
      if (!doctor) {
        throw new NotFoundException(
          `Doctor with ID ${dto.attendingDoctorId} not found`,
        );
      }
    }

    const admissionNumber = await this.generateAdmissionNumber(organizationId);

    return this.prisma.$transaction(async (tx) => {
      // Create admission
      const admission = await tx.admission.create({
        data: {
          organizationId,
          branchId,
          patientId,
          bedId,
          attendingDoctorId: doctorId,
          admissionNumber,
          admissionType: dto.admissionType || 'elective',
          status: 'admitted',
          diagnosis: dto.diagnosis || [],
          chiefComplaint: dto.chiefComplaint,
          treatmentPlan: dto.treatmentPlan,
          createdBy: userId,
        },
      });

      // Update bed status if allocated
      if (bedId) {
        await tx.bed.update({
          where: { id: bedId },
          data: { status: 'occupied' },
        });
      }

      return admission;
    });
  }

  async dischargeAdmission(
    organizationId: bigint,
    id: bigint,
    dto: DischargeAdmissionDto,
    userId?: bigint,
  ) {
    const admission = await this.prisma.admission.findFirst({
      where: { id, organizationId, deletedAt: null },
    });

    if (!admission) {
      throw new NotFoundException(`Admission record with ID ${id} not found`);
    }
    if (admission.status === 'discharged') {
      throw new BadRequestException('Patient is already discharged');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.admission.update({
        where: { id },
        data: {
          status: 'discharged',
          dischargeDate: new Date(),
          dischargeSummary: dto.dischargeSummary,
          updatedBy: userId,
        },
      });

      // Release the bed if occupied
      if (admission.bedId) {
        await tx.bed.update({
          where: { id: admission.bedId },
          data: { status: 'available' },
        });
      }

      return updated;
    });
  }

  async findAllAdmissions(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { admissionNumber: { contains: query.search, mode: 'insensitive' } },
        {
          patient: {
            firstName: { contains: query.search, mode: 'insensitive' },
          },
        },
        {
          patient: {
            lastName: { contains: query.search, mode: 'insensitive' },
          },
        },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.admission.count({ where }),
      this.prisma.admission.findMany({
        where,
        skip,
        take,
        orderBy: { admissionDate: 'desc' },
        include: {
          patient: true,
          bed: {
            include: {
              room: {
                include: {
                  ward: true,
                },
              },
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

  async findOneAdmission(organizationId: bigint, id: bigint) {
    const admission = await this.prisma.admission.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        patient: true,
        bed: {
          include: {
            room: {
              include: {
                ward: true,
              },
            },
          },
        },
        nursingNotes: true,
        vitals: true,
      },
    });
    if (!admission) {
      throw new NotFoundException(`Admission with ID ${id} not found`);
    }
    return admission;
  }

  // ============================================================================
  // NURSING NOTES
  // ============================================================================

  async addNursingNote(
    organizationId: bigint,
    admissionId: bigint,
    dto: CreateNursingNoteDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const admission = await this.prisma.admission.findFirst({
      where: { id: admissionId, organizationId, deletedAt: null },
    });
    if (!admission) {
      throw new NotFoundException(
        `Admission record with ID ${admissionId} not found`,
      );
    }

    return this.prisma.nursingNote.create({
      data: {
        organizationId,
        branchId,
        admissionId,
        noteType: dto.noteType || 'progress',
        content: dto.content,
        createdBy: userId,
      },
    });
  }

  async findNursingNotes(organizationId: bigint, admissionId: bigint) {
    const admission = await this.prisma.admission.findFirst({
      where: { id: admissionId, organizationId, deletedAt: null },
    });
    if (!admission) {
      throw new NotFoundException(
        `Admission record with ID ${admissionId} not found`,
      );
    }

    return this.prisma.nursingNote.findMany({
      where: { admissionId, deletedAt: null },
      orderBy: { recordedAt: 'desc' },
    });
  }
}
