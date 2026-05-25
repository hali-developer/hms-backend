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
exports.OtService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
let OtService = class OtService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async scheduleSurgery(organizationId, dto, userId, branchId) {
        const patientId = BigInt(dto.patientId);
        const surgeonId = BigInt(dto.surgeonId);
        const patient = await this.prisma.patient.findFirst({
            where: { id: patientId, organizationId, deletedAt: null },
        });
        if (!patient) {
            throw new common_1.NotFoundException(`Patient with ID ${dto.patientId} not found`);
        }
        const surgeon = await this.prisma.doctor.findFirst({
            where: { id: surgeonId, organizationId, deletedAt: null },
        });
        if (!surgeon) {
            throw new common_1.NotFoundException(`Surgeon with Doctor ID ${dto.surgeonId} not found`);
        }
        let anesthetistId = null;
        if (dto.anesthetistId) {
            anesthetistId = BigInt(dto.anesthetistId);
            const anesthetist = await this.prisma.doctor.findFirst({
                where: { id: anesthetistId, organizationId, deletedAt: null },
            });
            if (!anesthetist) {
                throw new common_1.NotFoundException(`Anesthetist with Doctor ID ${dto.anesthetistId} not found`);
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
    async updateSurgery(organizationId, id, dto, userId) {
        const surgery = await this.prisma.surgery.findFirst({
            where: { id, organizationId, deletedAt: null },
        });
        if (!surgery) {
            throw new common_1.NotFoundException(`Surgery with ID ${id} not found`);
        }
        const data = {
            updatedBy: userId,
        };
        if (dto.status)
            data.status = dto.status;
        if (dto.startTime)
            data.startTime = dto.startTime;
        if (dto.endTime)
            data.endTime = dto.endTime;
        if (dto.operationNotes)
            data.operationNotes = dto.operationNotes;
        if (dto.complications)
            data.complications = dto.complications;
        return this.prisma.surgery.update({
            where: { id },
            data,
        });
    }
    async findAllSurgeries(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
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
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneSurgery(organizationId, id) {
        const surgery = await this.prisma.surgery.findFirst({
            where: { id, organizationId, deletedAt: null },
        });
        if (!surgery) {
            throw new common_1.NotFoundException(`Surgery with ID ${id} not found`);
        }
        return surgery;
    }
};
exports.OtService = OtService;
exports.OtService = OtService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OtService);
//# sourceMappingURL=ot.service.js.map