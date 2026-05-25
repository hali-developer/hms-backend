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
exports.IpdService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
let IpdService = class IpdService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateAdmissionNumber(organizationId) {
        const year = new Date().getFullYear();
        const prefix = `IPD-${year}-`;
        const count = await this.prisma.admission.count({
            where: { organizationId, admissionNumber: { startsWith: prefix } },
        });
        return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
    }
    async createAdmission(organizationId, dto, userId, branchId) {
        const patientId = BigInt(dto.patientId);
        const patient = await this.prisma.patient.findFirst({
            where: { id: patientId, organizationId, deletedAt: null },
        });
        if (!patient) {
            throw new common_1.NotFoundException(`Patient with ID ${dto.patientId} not found`);
        }
        let bedId = null;
        if (dto.bedId) {
            bedId = BigInt(dto.bedId);
            const bed = await this.prisma.bed.findFirst({
                where: { id: bedId, organizationId, deletedAt: null },
            });
            if (!bed) {
                throw new common_1.NotFoundException(`Bed with ID ${dto.bedId} not found`);
            }
            if (bed.status !== 'available') {
                throw new common_1.BadRequestException(`Bed ${bed.bedNumber} is not available (Current status: ${bed.status})`);
            }
        }
        let doctorId = null;
        if (dto.attendingDoctorId) {
            doctorId = BigInt(dto.attendingDoctorId);
            const doctor = await this.prisma.doctor.findFirst({
                where: { id: doctorId, organizationId, deletedAt: null },
            });
            if (!doctor) {
                throw new common_1.NotFoundException(`Doctor with ID ${dto.attendingDoctorId} not found`);
            }
        }
        const admissionNumber = await this.generateAdmissionNumber(organizationId);
        return this.prisma.$transaction(async (tx) => {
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
            if (bedId) {
                await tx.bed.update({
                    where: { id: bedId },
                    data: { status: 'occupied' },
                });
            }
            return admission;
        });
    }
    async dischargeAdmission(organizationId, id, dto, userId) {
        const admission = await this.prisma.admission.findFirst({
            where: { id, organizationId, deletedAt: null },
        });
        if (!admission) {
            throw new common_1.NotFoundException(`Admission record with ID ${id} not found`);
        }
        if (admission.status === 'discharged') {
            throw new common_1.BadRequestException('Patient is already discharged');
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
            if (admission.bedId) {
                await tx.bed.update({
                    where: { id: admission.bedId },
                    data: { status: 'available' },
                });
            }
            return updated;
        });
    }
    async findAllAdmissions(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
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
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneAdmission(organizationId, id) {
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
            throw new common_1.NotFoundException(`Admission with ID ${id} not found`);
        }
        return admission;
    }
    async addNursingNote(organizationId, admissionId, dto, userId, branchId) {
        const admission = await this.prisma.admission.findFirst({
            where: { id: admissionId, organizationId, deletedAt: null },
        });
        if (!admission) {
            throw new common_1.NotFoundException(`Admission record with ID ${admissionId} not found`);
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
    async findNursingNotes(organizationId, admissionId) {
        const admission = await this.prisma.admission.findFirst({
            where: { id: admissionId, organizationId, deletedAt: null },
        });
        if (!admission) {
            throw new common_1.NotFoundException(`Admission record with ID ${admissionId} not found`);
        }
        return this.prisma.nursingNote.findMany({
            where: { admissionId, deletedAt: null },
            orderBy: { recordedAt: 'desc' },
        });
    }
};
exports.IpdService = IpdService;
exports.IpdService = IpdService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], IpdService);
//# sourceMappingURL=ipd.service.js.map