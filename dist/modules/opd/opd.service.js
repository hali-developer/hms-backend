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
exports.OpdService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const library_1 = require("@prisma/client/runtime/library");
const client_1 = require("@prisma/client");
let OpdService = class OpdService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createAppointment(organizationId, dto, userId, branchId) {
        const patientId = BigInt(dto.patientId);
        const doctorId = BigInt(dto.doctorId);
        const patient = await this.prisma.patient.findFirst({
            where: { id: patientId, organizationId, deletedAt: null },
        });
        if (!patient) {
            throw new common_1.NotFoundException(`Patient with ID ${dto.patientId} not found`);
        }
        const doctor = await this.prisma.doctor.findFirst({
            where: { id: doctorId, organizationId, deletedAt: null },
        });
        if (!doctor) {
            throw new common_1.NotFoundException(`Doctor with ID ${dto.doctorId} not found`);
        }
        let fee = dto.consultationFee !== undefined
            ? new library_1.Decimal(dto.consultationFee)
            : null;
        if (fee === null && doctor.consultationFee) {
            fee = doctor.consultationFee;
        }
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
    async findAllAppointments(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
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
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneAppointment(organizationId, id) {
        const appointment = await this.prisma.appointment.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: { patient: true, doctor: true, visit: true },
        });
        if (!appointment) {
            throw new common_1.NotFoundException(`Appointment with ID ${id} not found`);
        }
        return appointment;
    }
    async updateAppointment(organizationId, id, dto, userId) {
        await this.findOneAppointment(organizationId, id);
        const data = {
            updatedBy: userId,
        };
        if (dto.appointmentDate)
            data.appointmentDate = new Date(dto.appointmentDate);
        if (dto.startTime)
            data.startTime = dto.startTime;
        if (dto.endTime)
            data.endTime = dto.endTime;
        if (dto.appointmentType)
            data.appointmentType = dto.appointmentType;
        if (dto.status)
            data.status = dto.status;
        if (dto.tokenNumber)
            data.tokenNumber = dto.tokenNumber;
        if (dto.reason)
            data.reason = dto.reason;
        if (dto.notes)
            data.notes = dto.notes;
        if (dto.consultationFee !== undefined)
            data.consultationFee =
                dto.consultationFee !== null ? new library_1.Decimal(dto.consultationFee) : null;
        return this.prisma.appointment.update({
            where: { id },
            data,
        });
    }
    async cancelAppointment(organizationId, id, userId) {
        await this.findOneAppointment(organizationId, id);
        return this.prisma.appointment.update({
            where: { id },
            data: { status: 'cancelled', updatedBy: userId },
        });
    }
    async createVisit(organizationId, dto, userId, branchId) {
        const patientId = BigInt(dto.patientId);
        const doctorId = BigInt(dto.doctorId);
        const patient = await this.prisma.patient.findFirst({
            where: { id: patientId, organizationId, deletedAt: null },
        });
        if (!patient) {
            throw new common_1.NotFoundException(`Patient with ID ${dto.patientId} not found`);
        }
        const doctor = await this.prisma.doctor.findFirst({
            where: { id: doctorId, organizationId, deletedAt: null },
        });
        if (!doctor) {
            throw new common_1.NotFoundException(`Doctor with ID ${dto.doctorId} not found`);
        }
        let appointmentId = null;
        if (dto.appointmentId) {
            appointmentId = BigInt(dto.appointmentId);
            const appt = await this.prisma.appointment.findFirst({
                where: { id: appointmentId, organizationId, deletedAt: null },
            });
            if (!appt) {
                throw new common_1.NotFoundException(`Appointment with ID ${dto.appointmentId} not found`);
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
                diagnosis: dto.diagnosis || client_1.Prisma.JsonNull,
                clinicalNotes: dto.clinicalNotes,
                examination: dto.examination,
                plan: dto.plan,
                followUpDate: dto.followUpDate ? new Date(dto.followUpDate) : null,
                createdBy: userId,
            },
        });
    }
    async findAllVisits(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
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
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneVisit(organizationId, id) {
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
            throw new common_1.NotFoundException(`Visit with ID ${id} not found`);
        }
        return visit;
    }
    async updateVisit(organizationId, id, dto, userId) {
        await this.findOneVisit(organizationId, id);
        const data = {
            updatedBy: userId,
        };
        if (dto.visitType)
            data.visitType = dto.visitType;
        if (dto.status)
            data.status = dto.status;
        if (dto.chiefComplaint)
            data.chiefComplaint = dto.chiefComplaint;
        if (dto.diagnosis !== undefined)
            data.diagnosis = dto.diagnosis;
        if (dto.clinicalNotes)
            data.clinicalNotes = dto.clinicalNotes;
        if (dto.examination)
            data.examination = dto.examination;
        if (dto.plan)
            data.plan = dto.plan;
        if (dto.followUpDate)
            data.followUpDate = dto.followUpDate ? new Date(dto.followUpDate) : null;
        return this.prisma.visit.update({
            where: { id },
            data,
        });
    }
    async createVital(organizationId, dto, userId, branchId) {
        const patientId = BigInt(dto.patientId);
        const patient = await this.prisma.patient.findFirst({
            where: { id: patientId, organizationId, deletedAt: null },
        });
        if (!patient) {
            throw new common_1.NotFoundException(`Patient with ID ${dto.patientId} not found`);
        }
        let visitId = null;
        if (dto.visitId) {
            visitId = BigInt(dto.visitId);
            const visit = await this.prisma.visit.findFirst({
                where: { id: visitId, organizationId, deletedAt: null },
            });
            if (!visit) {
                throw new common_1.NotFoundException(`Visit with ID ${dto.visitId} not found`);
            }
        }
        let admissionId = null;
        if (dto.admissionId) {
            admissionId = BigInt(dto.admissionId);
            const admission = await this.prisma.admission.findFirst({
                where: { id: admissionId, organizationId, deletedAt: null },
            });
            if (!admission) {
                throw new common_1.NotFoundException(`Admission with ID ${dto.admissionId} not found`);
            }
        }
        return this.prisma.vital.create({
            data: {
                organizationId,
                branchId,
                patientId,
                visitId,
                admissionId,
                temperature: dto.temperature !== undefined ? new library_1.Decimal(dto.temperature) : null,
                bloodPressureSystolic: dto.bloodPressureSystolic,
                bloodPressureDiastolic: dto.bloodPressureDiastolic,
                heartRate: dto.heartRate,
                respiratoryRate: dto.respiratoryRate,
                oxygenSaturation: dto.oxygenSaturation !== undefined
                    ? new library_1.Decimal(dto.oxygenSaturation)
                    : null,
                weight: dto.weight !== undefined ? new library_1.Decimal(dto.weight) : null,
                height: dto.height !== undefined ? new library_1.Decimal(dto.height) : null,
                bmi: dto.bmi !== undefined ? new library_1.Decimal(dto.bmi) : null,
                painScore: dto.painScore,
                bloodSugar: dto.bloodSugar !== undefined ? new library_1.Decimal(dto.bloodSugar) : null,
                notes: dto.notes,
                createdBy: userId,
            },
        });
    }
    async getPatientVitals(organizationId, patientId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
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
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async createPrescription(organizationId, dto, userId, branchId) {
        const patientId = BigInt(dto.patientId);
        const patient = await this.prisma.patient.findFirst({
            where: { id: patientId, organizationId, deletedAt: null },
        });
        if (!patient) {
            throw new common_1.NotFoundException(`Patient with ID ${dto.patientId} not found`);
        }
        let visitId = null;
        if (dto.visitId) {
            visitId = BigInt(dto.visitId);
            const visit = await this.prisma.visit.findFirst({
                where: { id: visitId, organizationId, deletedAt: null },
            });
            if (!visit) {
                throw new common_1.NotFoundException(`Visit with ID ${dto.visitId} not found`);
            }
        }
        let admissionId = null;
        if (dto.admissionId) {
            admissionId = BigInt(dto.admissionId);
            const admission = await this.prisma.admission.findFirst({
                where: { id: admissionId, organizationId, deletedAt: null },
            });
            if (!admission) {
                throw new common_1.NotFoundException(`Admission with ID ${dto.admissionId} not found`);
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
    async getPrescription(organizationId, id) {
        const prescription = await this.prisma.prescription.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: {
                patient: true,
                items: true,
            },
        });
        if (!prescription) {
            throw new common_1.NotFoundException(`Prescription with ID ${id} not found`);
        }
        return prescription;
    }
};
exports.OpdService = OpdService;
exports.OpdService = OpdService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OpdService);
//# sourceMappingURL=opd.service.js.map