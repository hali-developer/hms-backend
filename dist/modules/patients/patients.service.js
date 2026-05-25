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
exports.PatientsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const client_1 = require("@prisma/client");
let PatientsService = class PatientsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateMRN(organizationId) {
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
    async create(organizationId, dto, userId, branchId) {
        let mrn = dto.mrn;
        if (!mrn) {
            mrn = await this.generateMRN(organizationId);
        }
        else {
            const existing = await this.prisma.patient.findFirst({
                where: {
                    organizationId,
                    mrn,
                    deletedAt: null,
                },
            });
            if (existing) {
                throw new common_1.BadRequestException(`Patient with MRN ${mrn} already exists`);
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
                allergies: dto.allergies || client_1.Prisma.JsonNull,
                medicalHistory: dto.medicalHistory || client_1.Prisma.JsonNull,
                photoUrl: dto.photoUrl,
                isActive: dto.isActive ?? true,
                createdBy: userId,
            },
        });
    }
    async findAll(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = {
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
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOne(organizationId, id) {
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
            throw new common_1.NotFoundException(`Patient with ID ${id} not found`);
        }
        return patient;
    }
    async update(organizationId, id, dto, userId) {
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
                throw new common_1.BadRequestException(`Patient with MRN ${dto.mrn} already exists`);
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
                medicalHistory: dto.medicalHistory !== undefined ? dto.medicalHistory : undefined,
                photoUrl: dto.photoUrl,
                isActive: dto.isActive,
                updatedBy: userId,
            },
        });
    }
    async remove(organizationId, id, userId) {
        await this.findOne(organizationId, id);
        return this.prisma.patient.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                updatedBy: userId,
            },
        });
    }
};
exports.PatientsService = PatientsService;
exports.PatientsService = PatientsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PatientsService);
//# sourceMappingURL=patients.service.js.map