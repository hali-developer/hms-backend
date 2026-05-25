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
exports.DoctorsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const library_1 = require("@prisma/client/runtime/library");
const client_1 = require("@prisma/client");
let DoctorsService = class DoctorsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(organizationId, dto, userId, branchId) {
        let departmentId = null;
        if (dto.departmentId) {
            departmentId = BigInt(dto.departmentId);
            const department = await this.prisma.department.findFirst({
                where: { id: departmentId, organizationId, deletedAt: null },
            });
            if (!department) {
                throw new common_1.NotFoundException(`Department with ID ${dto.departmentId} not found`);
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
                consultationFee: dto.consultationFee !== undefined
                    ? new library_1.Decimal(dto.consultationFee)
                    : null,
                followUpFee: dto.followUpFee !== undefined ? new library_1.Decimal(dto.followUpFee) : null,
                scheduleConfig: dto.scheduleConfig || client_1.Prisma.JsonNull,
                isActive: dto.isActive ?? true,
                photoUrl: dto.photoUrl,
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
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOne(organizationId, id) {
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
            throw new common_1.NotFoundException(`Doctor with ID ${id} not found`);
        }
        return doctor;
    }
    async update(organizationId, id, dto, userId) {
        const doctor = await this.findOne(organizationId, id);
        let departmentId = doctor.departmentId;
        if (dto.departmentId !== undefined) {
            if (dto.departmentId === null || dto.departmentId === '') {
                departmentId = null;
            }
            else {
                const targetDeptId = BigInt(dto.departmentId);
                const department = await this.prisma.department.findFirst({
                    where: { id: targetDeptId, organizationId, deletedAt: null },
                });
                if (!department) {
                    throw new common_1.NotFoundException(`Department with ID ${dto.departmentId} not found`);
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
                consultationFee: dto.consultationFee !== undefined
                    ? new library_1.Decimal(dto.consultationFee)
                    : undefined,
                followUpFee: dto.followUpFee !== undefined
                    ? new library_1.Decimal(dto.followUpFee)
                    : undefined,
                scheduleConfig: dto.scheduleConfig !== undefined ? dto.scheduleConfig : undefined,
                isActive: dto.isActive,
                photoUrl: dto.photoUrl,
                updatedBy: userId,
            },
        });
    }
    async remove(organizationId, id, userId) {
        await this.findOne(organizationId, id);
        return this.prisma.doctor.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                updatedBy: userId,
            },
        });
    }
};
exports.DoctorsService = DoctorsService;
exports.DoctorsService = DoctorsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DoctorsService);
//# sourceMappingURL=doctors.service.js.map