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
exports.HrmService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const library_1 = require("@prisma/client/runtime/library");
let HrmService = class HrmService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createDesignation(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.designation.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Designation with code ${dto.code} already exists`);
        }
        return this.prisma.designation.create({
            data: {
                organizationId,
                branchId,
                name: dto.name,
                code: dto.code,
                level: dto.level ?? 1,
                createdBy: userId,
            },
        });
    }
    async findAllDesignations(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.name = { contains: query.search, mode: 'insensitive' };
        }
        const [total, items] = await Promise.all([
            this.prisma.designation.count({ where }),
            this.prisma.designation.findMany({
                where,
                skip,
                take,
                orderBy: { level: 'desc' },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async createEmployee(organizationId, dto, userId, branchId) {
        const existing = await this.prisma.employee.findFirst({
            where: {
                organizationId,
                employeeCode: dto.employeeCode,
                deletedAt: null,
            },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Employee with code ${dto.employeeCode} already exists`);
        }
        let deptId = null;
        if (dto.departmentId) {
            deptId = BigInt(dto.departmentId);
            const dept = await this.prisma.department.findFirst({
                where: { id: deptId, organizationId, deletedAt: null },
            });
            if (!dept) {
                throw new common_1.NotFoundException(`Department with ID ${dto.departmentId} not found`);
            }
        }
        let desigId = null;
        if (dto.designationId) {
            desigId = BigInt(dto.designationId);
            const desig = await this.prisma.designation.findFirst({
                where: { id: desigId, organizationId, deletedAt: null },
            });
            if (!desig) {
                throw new common_1.NotFoundException(`Designation with ID ${dto.designationId} not found`);
            }
        }
        return this.prisma.employee.create({
            data: {
                organizationId,
                branchId,
                employeeCode: dto.employeeCode,
                firstName: dto.firstName,
                lastName: dto.lastName,
                email: dto.email,
                phone: dto.phone,
                departmentId: deptId,
                designationId: desigId,
                dateOfJoining: dto.dateOfJoining ? new Date(dto.dateOfJoining) : null,
                salary: dto.salary ? new library_1.Decimal(dto.salary) : null,
                employmentType: dto.employmentType || 'full_time',
                status: 'active',
                createdBy: userId,
            },
        });
    }
    async findAllEmployees(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
        if (query.search) {
            where.OR = [
                { firstName: { contains: query.search, mode: 'insensitive' } },
                { lastName: { contains: query.search, mode: 'insensitive' } },
                { employeeCode: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.employee.count({ where }),
            this.prisma.employee.findMany({
                where,
                skip,
                take,
                orderBy: { employeeCode: 'asc' },
                include: {
                    attendances: { take: 5, orderBy: { attendanceDate: 'desc' } },
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async findOneEmployee(organizationId, id) {
        const emp = await this.prisma.employee.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: {
                attendances: true,
                leaves: true,
                payrolls: true,
            },
        });
        if (!emp) {
            throw new common_1.NotFoundException(`Employee with ID ${id} not found`);
        }
        return emp;
    }
    async recordAttendance(organizationId, dto, userId) {
        const empId = BigInt(dto.employeeId);
        const emp = await this.prisma.employee.findFirst({
            where: { id: empId, organizationId, deletedAt: null },
        });
        if (!emp) {
            throw new common_1.NotFoundException(`Employee with ID ${dto.employeeId} not found`);
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const existing = await this.prisma.attendance.findFirst({
            where: { employeeId: empId, attendanceDate: today },
        });
        const checkIn = dto.checkIn ? new Date(dto.checkIn) : null;
        const checkOut = dto.checkOut ? new Date(dto.checkOut) : null;
        let workHours = null;
        if (checkIn && checkOut) {
            const diffMs = checkOut.getTime() - checkIn.getTime();
            const hours = Math.max(0, diffMs / (1000 * 60 * 60));
            workHours = new library_1.Decimal(hours.toFixed(2));
        }
        if (existing) {
            return this.prisma.attendance.update({
                where: { id: existing.id },
                data: {
                    checkIn: checkIn || existing.checkIn,
                    checkOut: checkOut || existing.checkOut,
                    status: dto.status || existing.status,
                    workHours: workHours || existing.workHours,
                    notes: dto.notes || existing.notes,
                },
            });
        }
        else {
            return this.prisma.attendance.create({
                data: {
                    organizationId,
                    employeeId: empId,
                    attendanceDate: today,
                    checkIn: checkIn || new Date(),
                    checkOut,
                    status: dto.status || 'present',
                    workHours,
                    notes: dto.notes,
                },
            });
        }
    }
    async requestLeave(organizationId, dto, userId, branchId) {
        const empId = BigInt(dto.employeeId);
        const emp = await this.prisma.employee.findFirst({
            where: { id: empId, organizationId, deletedAt: null },
        });
        if (!emp) {
            throw new common_1.NotFoundException(`Employee with ID ${dto.employeeId} not found`);
        }
        const start = new Date(dto.startDate);
        const end = new Date(dto.endDate);
        const diffMs = end.getTime() - start.getTime();
        const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)) + 1);
        return this.prisma.leave.create({
            data: {
                organizationId,
                branchId,
                employeeId: empId,
                leaveType: dto.leaveType,
                startDate: start,
                endDate: end,
                days: new library_1.Decimal(days),
                reason: dto.reason,
                status: 'pending',
                createdBy: userId,
            },
        });
    }
    async approveLeave(organizationId, leaveId, userId) {
        const leave = await this.prisma.leave.findFirst({
            where: { id: leaveId, organizationId, deletedAt: null },
        });
        if (!leave) {
            throw new common_1.NotFoundException(`Leave request with ID ${leaveId} not found`);
        }
        return this.prisma.leave.update({
            where: { id: leaveId },
            data: {
                status: 'approved',
                approvedBy: userId,
                approvedAt: new Date(),
            },
        });
    }
    async processPayroll(organizationId, dto, userId, branchId) {
        const empId = BigInt(dto.employeeId);
        const emp = await this.prisma.employee.findFirst({
            where: { id: empId, organizationId, deletedAt: null },
        });
        if (!emp) {
            throw new common_1.NotFoundException(`Employee with ID ${dto.employeeId} not found`);
        }
        if (!emp.salary) {
            throw new common_1.BadRequestException(`Employee ${emp.firstName} ${emp.lastName} does not have a base salary configured.`);
        }
        const basicSalary = emp.salary;
        const allowances = dto.allowances
            ? new library_1.Decimal(dto.allowances)
            : new library_1.Decimal(0);
        const deductions = dto.deductions
            ? new library_1.Decimal(dto.deductions)
            : new library_1.Decimal(0);
        const overtimePay = dto.overtimePay
            ? new library_1.Decimal(dto.overtimePay)
            : new library_1.Decimal(0);
        const taxDeduction = dto.taxDeduction
            ? new library_1.Decimal(dto.taxDeduction)
            : new library_1.Decimal(0);
        const grossSalary = basicSalary
            .plus(allowances)
            .plus(overtimePay)
            .minus(deductions);
        const netSalary = grossSalary.minus(taxDeduction);
        return this.prisma.$transaction(async (tx) => {
            let expenseAccount = await tx.account.findFirst({
                where: { organizationId, code: '510000', deletedAt: null },
            });
            if (!expenseAccount) {
                expenseAccount = await tx.account.create({
                    data: {
                        organizationId,
                        name: 'Staff Salary Expense',
                        code: '510000',
                        accountType: 'expense',
                        isSystem: true,
                    },
                });
            }
            let bankAccount = await tx.account.findFirst({
                where: { organizationId, code: '101000', deletedAt: null },
            });
            if (!bankAccount) {
                bankAccount = await tx.account.create({
                    data: {
                        organizationId,
                        name: 'Cash / Bank',
                        code: '101000',
                        accountType: 'asset',
                        isSystem: true,
                    },
                });
            }
            const today = new Date();
            const yearMonth = `${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}`;
            const count = await tx.journalEntry.count({
                where: {
                    organizationId,
                    entryNumber: { startsWith: `JE-${yearMonth}-` },
                },
            });
            const entryNumber = `JE-${yearMonth}-${(count + 1).toString().padStart(5, '0')}`;
            const journalEntry = await tx.journalEntry.create({
                data: {
                    organizationId,
                    branchId,
                    entryNumber,
                    entryDate: today,
                    description: `Payroll Salary payout for ${emp.firstName} ${emp.lastName} - Month: ${dto.payrollMonth}/${dto.payrollYear}`,
                    sourceModule: 'payroll',
                    status: 'posted',
                    totalDebit: netSalary,
                    totalCredit: netSalary,
                    createdBy: userId,
                    items: {
                        create: [
                            {
                                accountId: expenseAccount.id,
                                debit: netSalary,
                                credit: new library_1.Decimal(0),
                                description: `Salary Expense - ${emp.employeeCode}`,
                            },
                            {
                                accountId: bankAccount.id,
                                debit: new library_1.Decimal(0),
                                credit: netSalary,
                                description: `Bank Payout - ${emp.employeeCode}`,
                            },
                        ],
                    },
                },
            });
            const payroll = await tx.payroll.create({
                data: {
                    organizationId,
                    branchId,
                    employeeId: empId,
                    payrollMonth: dto.payrollMonth,
                    payrollYear: dto.payrollYear,
                    basicSalary,
                    allowances,
                    deductions,
                    overtimePay,
                    grossSalary,
                    taxDeduction,
                    netSalary,
                    status: 'paid',
                    paidAt: today,
                    journalEntryId: journalEntry.id,
                    createdBy: userId,
                },
            });
            return payroll;
        });
    }
};
exports.HrmService = HrmService;
exports.HrmService = HrmService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HrmService);
//# sourceMappingURL=hrm.service.js.map