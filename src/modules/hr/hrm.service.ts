import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import {
  CreateEmployeeDto,
  CreateDesignationDto,
} from './dto/create-employee.dto';
import { RecordAttendanceDto } from './dto/record-attendance.dto';
import { RequestLeaveDto } from './dto/request-leave.dto';
import { ProcessPayrollDto } from './dto/process-payroll.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class HrmService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // DESIGNATIONS
  // ============================================================================

  async createDesignation(
    organizationId: bigint,
    dto: CreateDesignationDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.designation.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Designation with code ${dto.code} already exists`,
      );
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

  async findAllDesignations(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  // ============================================================================
  // EMPLOYEES
  // ============================================================================

  async createEmployee(
    organizationId: bigint,
    dto: CreateEmployeeDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.employee.findFirst({
      where: {
        organizationId,
        employeeCode: dto.employeeCode,
        deletedAt: null,
      },
    });
    if (existing) {
      throw new BadRequestException(
        `Employee with code ${dto.employeeCode} already exists`,
      );
    }

    let deptId: bigint | null = null;
    if (dto.departmentId) {
      deptId = BigInt(dto.departmentId);
      const dept = await this.prisma.department.findFirst({
        where: { id: deptId, organizationId, deletedAt: null },
      });
      if (!dept) {
        throw new NotFoundException(
          `Department with ID ${dto.departmentId} not found`,
        );
      }
    }

    let desigId: bigint | null = null;
    if (dto.designationId) {
      desigId = BigInt(dto.designationId);
      const desig = await this.prisma.designation.findFirst({
        where: { id: desigId, organizationId, deletedAt: null },
      });
      if (!desig) {
        throw new NotFoundException(
          `Designation with ID ${dto.designationId} not found`,
        );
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
        salary: dto.salary ? new Decimal(dto.salary) : null,
        employmentType: dto.employmentType || 'full_time',
        status: 'active',
        createdBy: userId,
      },
    });
  }

  async findAllEmployees(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneEmployee(organizationId: bigint, id: bigint) {
    const emp = await this.prisma.employee.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        attendances: true,
        leaves: true,
        payrolls: true,
      },
    });
    if (!emp) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }
    return emp;
  }

  // ============================================================================
  // ATTENDANCE
  // ============================================================================

  async recordAttendance(
    organizationId: bigint,
    dto: RecordAttendanceDto,
    userId?: bigint,
  ) {
    const empId = BigInt(dto.employeeId);
    const emp = await this.prisma.employee.findFirst({
      where: { id: empId, organizationId, deletedAt: null },
    });
    if (!emp) {
      throw new NotFoundException(
        `Employee with ID ${dto.employeeId} not found`,
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await this.prisma.attendance.findFirst({
      where: { employeeId: empId, attendanceDate: today },
    });

    const checkIn: Date | null = dto.checkIn ? new Date(dto.checkIn) : null;
    const checkOut: Date | null = dto.checkOut ? new Date(dto.checkOut) : null;

    let workHours: Decimal | null = null;
    if (checkIn && checkOut) {
      const diffMs = checkOut.getTime() - checkIn.getTime();
      const hours = Math.max(0, diffMs / (1000 * 60 * 60));
      workHours = new Decimal(hours.toFixed(2));
    }

    if (existing) {
      // Update checkOut and workHours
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
    } else {
      // Create new attendance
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

  // ============================================================================
  // LEAVES
  // ============================================================================

  async requestLeave(
    organizationId: bigint,
    dto: RequestLeaveDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const empId = BigInt(dto.employeeId);
    const emp = await this.prisma.employee.findFirst({
      where: { id: empId, organizationId, deletedAt: null },
    });
    if (!emp) {
      throw new NotFoundException(
        `Employee with ID ${dto.employeeId} not found`,
      );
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
        days: new Decimal(days),
        reason: dto.reason,
        status: 'pending',
        createdBy: userId,
      },
    });
  }

  async approveLeave(organizationId: bigint, leaveId: bigint, userId?: bigint) {
    const leave = await this.prisma.leave.findFirst({
      where: { id: leaveId, organizationId, deletedAt: null },
    });
    if (!leave) {
      throw new NotFoundException(`Leave request with ID ${leaveId} not found`);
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

  // ============================================================================
  // PAYROLL PROCESSING & FINANCE LEDGER INTEGRATION
  // ============================================================================

  async processPayroll(
    organizationId: bigint,
    dto: ProcessPayrollDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const empId = BigInt(dto.employeeId);
    const emp = await this.prisma.employee.findFirst({
      where: { id: empId, organizationId, deletedAt: null },
    });

    if (!emp) {
      throw new NotFoundException(
        `Employee with ID ${dto.employeeId} not found`,
      );
    }
    if (!emp.salary) {
      throw new BadRequestException(
        `Employee ${emp.firstName} ${emp.lastName} does not have a base salary configured.`,
      );
    }

    const basicSalary = emp.salary;
    const allowances = dto.allowances
      ? new Decimal(dto.allowances)
      : new Decimal(0);
    const deductions = dto.deductions
      ? new Decimal(dto.deductions)
      : new Decimal(0);
    const overtimePay = dto.overtimePay
      ? new Decimal(dto.overtimePay)
      : new Decimal(0);
    const taxDeduction = dto.taxDeduction
      ? new Decimal(dto.taxDeduction)
      : new Decimal(0);

    const grossSalary = basicSalary
      .plus(allowances)
      .plus(overtimePay)
      .minus(deductions);
    const netSalary = grossSalary.minus(taxDeduction);

    return this.prisma.$transaction(async (tx) => {
      // Find or create payroll ledger accounts dynamically to satisfy double entry bookkeeping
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

      // Generate unique journal entry number
      const today = new Date();
      const yearMonth = `${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}`;
      const count = await tx.journalEntry.count({
        where: {
          organizationId,
          entryNumber: { startsWith: `JE-${yearMonth}-` },
        },
      });
      const entryNumber = `JE-${yearMonth}-${(count + 1).toString().padStart(5, '0')}`;

      // Create Balanced Double Entry Journal: Debit Salary Expense, Credit Bank Asset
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
                credit: new Decimal(0),
                description: `Salary Expense - ${emp.employeeCode}`,
              },
              {
                accountId: bankAccount.id,
                debit: new Decimal(0),
                credit: netSalary,
                description: `Bank Payout - ${emp.employeeCode}`,
              },
            ],
          },
        },
      });

      // Create Payroll record linked to the double entry transaction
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
}
