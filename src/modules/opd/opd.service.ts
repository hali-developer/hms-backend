import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { CreateVisitDto } from './dto/create-visit.dto';
import { CreateVitalDto } from './dto/create-vital.dto';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Decimal } from '@prisma/client/runtime/library';
import { Prisma } from '@prisma/client';

@Injectable()
export class OpdService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // APPOINTMENTS
  // ============================================================================

  async createAppointment(
    organizationId: bigint,
    dto: CreateAppointmentDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const patientId = BigInt(dto.patientId);
    const doctorId = BigInt(dto.doctorId);

    // Verify patient
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, organizationId, deletedAt: null },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);
    }

    // Verify doctor
    const doctor = await this.prisma.doctor.findFirst({
      where: { id: doctorId, organizationId, deletedAt: null },
    });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${dto.doctorId} not found`);
    }

    // Determine consultation fee if not explicitly provided
    let fee =
      dto.consultationFee !== undefined
        ? new Decimal(dto.consultationFee)
        : null;
    if (fee === null && doctor.consultationFee) {
      fee = doctor.consultationFee;
    }

    // Default token number to sequential daily count for doctor
    let token = dto.tokenNumber;
    if (!token) {
      const startOfDay = new Date(dto.appointmentDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(dto.appointmentDate);
      endOfDay.setHours(23, 59, 59, 999);

      const dailyCount = await this.prisma.appointment.count({
        where: {
          organizationId,
          doctorId,
          appointmentDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });
      token = dailyCount + 1;
    }

    return this.prisma.appointment.create({
      data: {
        organizationId,
        branchId,
        patientId,
        doctorId,
        appointmentDate: new Date(dto.appointmentDate),
        startTime: dto.startTime,
        endTime: dto.endTime,
        appointmentType: dto.appointmentType || 'consultation',
        status: 'scheduled',
        tokenNumber: token,
        reason: dto.reason,
        notes: dto.notes,
        consultationFee: fee,
        createdBy: userId,
      },
    });
  }

  async findAllAppointments(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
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
        {
          doctor: {
            firstName: { contains: query.search, mode: 'insensitive' },
          },
        },
        {
          doctor: { lastName: { contains: query.search, mode: 'insensitive' } },
        },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.appointment.count({ where }),
      this.prisma.appointment.findMany({
        where,
        skip,
        take,
        orderBy: { appointmentDate: 'desc' },
        include: {
          patient: true,
          doctor: true,
        },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneAppointment(organizationId: bigint, id: bigint) {
    const appointment = await this.prisma.appointment.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { patient: true, doctor: true, visit: true },
    });
    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }
    return appointment;
  }

  async updateAppointment(
    organizationId: bigint,
    id: bigint,
    dto: any,
    userId?: bigint,
  ) {
    await this.findOneAppointment(organizationId, id);

    const data: any = {
      updatedBy: userId,
    };

    if (dto.appointmentDate)
      data.appointmentDate = new Date(dto.appointmentDate);
    if (dto.startTime) data.startTime = dto.startTime;
    if (dto.endTime) data.endTime = dto.endTime;
    if (dto.appointmentType) data.appointmentType = dto.appointmentType;
    if (dto.status) data.status = dto.status;
    if (dto.tokenNumber) data.tokenNumber = dto.tokenNumber;
    if (dto.reason) data.reason = dto.reason;
    if (dto.notes) data.notes = dto.notes;
    if (dto.consultationFee !== undefined)
      data.consultationFee =
        dto.consultationFee !== null ? new Decimal(dto.consultationFee) : null;

    return this.prisma.appointment.update({
      where: { id },
      data,
    });
  }

  async cancelAppointment(organizationId: bigint, id: bigint, userId?: bigint) {
    await this.findOneAppointment(organizationId, id);
    return this.prisma.appointment.update({
      where: { id },
      data: { status: 'cancelled', updatedBy: userId },
    });
  }

  // ============================================================================
  // VISITS
  // ============================================================================

  async createVisit(
    organizationId: bigint,
    dto: CreateVisitDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const patientId = BigInt(dto.patientId);
    const doctorId = BigInt(dto.doctorId);

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, organizationId, deletedAt: null },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);
    }

    const doctor = await this.prisma.doctor.findFirst({
      where: { id: doctorId, organizationId, deletedAt: null },
    });
    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${dto.doctorId} not found`);
    }

    let appointmentId: bigint | null = null;
    if (dto.appointmentId) {
      appointmentId = BigInt(dto.appointmentId);
      const appt = await this.prisma.appointment.findFirst({
        where: { id: appointmentId, organizationId, deletedAt: null },
      });
      if (!appt) {
        throw new NotFoundException(
          `Appointment with ID ${dto.appointmentId} not found`,
        );
      }
    }

    return this.prisma.visit.create({
      data: {
        organizationId,
        branchId,
        patientId,
        doctorId,
        appointmentId,
        visitType: dto.visitType || 'opd',
        status: dto.status || 'in_progress',
        chiefComplaint: dto.chiefComplaint,
        diagnosis: dto.diagnosis || Prisma.JsonNull,
        clinicalNotes: dto.clinicalNotes,
        examination: dto.examination,
        plan: dto.plan,
        followUpDate: dto.followUpDate ? new Date(dto.followUpDate) : null,
        createdBy: userId,
      },
    });
  }

  async findAllVisits(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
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
      this.prisma.visit.count({ where }),
      this.prisma.visit.findMany({
        where,
        skip,
        take,
        orderBy: { visitDate: 'desc' },
        include: {
          patient: true,
          doctor: true,
        },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneVisit(organizationId: bigint, id: bigint) {
    const visit = await this.prisma.visit.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        patient: true,
        doctor: true,
        vitals: true,
        prescriptions: { include: { items: true } },
      },
    });
    if (!visit) {
      throw new NotFoundException(`Visit with ID ${id} not found`);
    }
    return visit;
  }

  async updateVisit(
    organizationId: bigint,
    id: bigint,
    dto: any,
    userId?: bigint,
  ) {
    await this.findOneVisit(organizationId, id);

    const data: any = {
      updatedBy: userId,
    };

    if (dto.visitType) data.visitType = dto.visitType;
    if (dto.status) data.status = dto.status;
    if (dto.chiefComplaint) data.chiefComplaint = dto.chiefComplaint;
    if (dto.diagnosis !== undefined) data.diagnosis = dto.diagnosis;
    if (dto.clinicalNotes) data.clinicalNotes = dto.clinicalNotes;
    if (dto.examination) data.examination = dto.examination;
    if (dto.plan) data.plan = dto.plan;
    if (dto.followUpDate)
      data.followUpDate = dto.followUpDate ? new Date(dto.followUpDate) : null;

    return this.prisma.visit.update({
      where: { id },
      data,
    });
  }

  // ============================================================================
  // VITALS
  // ============================================================================

  async createVital(
    organizationId: bigint,
    dto: CreateVitalDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const patientId = BigInt(dto.patientId);

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, organizationId, deletedAt: null },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);
    }

    let visitId: bigint | null = null;
    if (dto.visitId) {
      visitId = BigInt(dto.visitId);
      const visit = await this.prisma.visit.findFirst({
        where: { id: visitId, organizationId, deletedAt: null },
      });
      if (!visit) {
        throw new NotFoundException(`Visit with ID ${dto.visitId} not found`);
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

    return this.prisma.vital.create({
      data: {
        organizationId,
        branchId,
        patientId,
        visitId,
        admissionId,
        temperature:
          dto.temperature !== undefined ? new Decimal(dto.temperature) : null,
        bloodPressureSystolic: dto.bloodPressureSystolic,
        bloodPressureDiastolic: dto.bloodPressureDiastolic,
        heartRate: dto.heartRate,
        respiratoryRate: dto.respiratoryRate,
        oxygenSaturation:
          dto.oxygenSaturation !== undefined
            ? new Decimal(dto.oxygenSaturation)
            : null,
        weight: dto.weight !== undefined ? new Decimal(dto.weight) : null,
        height: dto.height !== undefined ? new Decimal(dto.height) : null,
        bmi: dto.bmi !== undefined ? new Decimal(dto.bmi) : null,
        painScore: dto.painScore,
        bloodSugar:
          dto.bloodSugar !== undefined ? new Decimal(dto.bloodSugar) : null,
        notes: dto.notes,
        createdBy: userId,
      },
    });
  }

  async getPatientVitals(
    organizationId: bigint,
    patientId: bigint,
    query: PaginationDto,
  ) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where = { patientId, organizationId, deletedAt: null };

    const [total, items] = await Promise.all([
      this.prisma.vital.count({ where }),
      this.prisma.vital.findMany({
        where,
        skip,
        take,
        orderBy: { recordedAt: 'desc' },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  // ============================================================================
  // PRESCRIPTIONS
  // ============================================================================

  async createPrescription(
    organizationId: bigint,
    dto: CreatePrescriptionDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const patientId = BigInt(dto.patientId);

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, organizationId, deletedAt: null },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);
    }

    let visitId: bigint | null = null;
    if (dto.visitId) {
      visitId = BigInt(dto.visitId);
      const visit = await this.prisma.visit.findFirst({
        where: { id: visitId, organizationId, deletedAt: null },
      });
      if (!visit) {
        throw new NotFoundException(`Visit with ID ${dto.visitId} not found`);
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

    const itemsData = dto.items.map((item) => ({
      medicineId: item.medicineId ? BigInt(item.medicineId) : null,
      medicineName: item.medicineName,
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.duration,
      route: item.route,
      instructions: item.instructions,
      quantity: item.quantity,
    }));

    return this.prisma.prescription.create({
      data: {
        organizationId,
        branchId,
        patientId,
        visitId,
        admissionId,
        prescribedBy: userId || BigInt(0),
        status: 'active',
        notes: dto.notes,
        createdBy: userId,
        items: {
          create: itemsData,
        },
      },
      include: {
        items: true,
      },
    });
  }

  async getPrescription(organizationId: bigint, id: bigint) {
    const prescription = await this.prisma.prescription.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        patient: true,
        items: true,
      },
    });
    if (!prescription) {
      throw new NotFoundException(`Prescription with ID ${id} not found`);
    }
    return prescription;
  }
}
