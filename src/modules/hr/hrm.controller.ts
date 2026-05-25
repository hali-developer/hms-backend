import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { HrmService } from './hrm.service';
import {
  CreateEmployeeDto,
  CreateDesignationDto,
} from './dto/create-employee.dto';
import { RecordAttendanceDto } from './dto/record-attendance.dto';
import { RequestLeaveDto } from './dto/request-leave.dto';
import { ProcessPayrollDto } from './dto/process-payroll.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Human Resource Management (HRM)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('hr')
export class HrmController {
  constructor(private readonly hrmService: HrmService) {}

  // ============================================================================
  // DESIGNATIONS
  // ============================================================================

  @Post('designations')
  @RequirePermissions('hrm.employee.create')
  @ApiOperation({ summary: 'Create a new employee designation/job role' })
  async createDesignation(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateDesignationDto,
  ) {
    return this.hrmService.createDesignation(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('designations')
  @RequirePermissions('hrm.employee.view')
  @ApiOperation({ summary: 'List all employee designations' })
  @ApiPaginatedResponse(Object)
  async findAllDesignations(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.hrmService.findAllDesignations(
      BigInt(user.organizationId),
      query,
    );
  }

  // ============================================================================
  // EMPLOYEES
  // ============================================================================

  @Post('employees')
  @RequirePermissions('hrm.employee.create')
  @ApiOperation({ summary: 'Onboard/Add a new hospital employee' })
  async createEmployee(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateEmployeeDto,
  ) {
    return this.hrmService.createEmployee(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('employees')
  @RequirePermissions('hrm.employee.view')
  @ApiOperation({ summary: 'List all hospital employees' })
  @ApiPaginatedResponse(Object)
  async findAllEmployees(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.hrmService.findAllEmployees(BigInt(user.organizationId), query);
  }

  @Get('employees/:id')
  @RequirePermissions('hrm.employee.view')
  @ApiOperation({
    summary: 'Get employee details profile, attendance & payroll',
  })
  async findOneEmployee(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.hrmService.findOneEmployee(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  // ============================================================================
  // ATTENDANCE
  // ============================================================================

  @Post('attendance')
  @RequirePermissions('hrm.employee.update')
  @ApiOperation({ summary: 'Log employee check-in or check-out' })
  async recordAttendance(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RecordAttendanceDto,
  ) {
    return this.hrmService.recordAttendance(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
    );
  }

  // ============================================================================
  // LEAVES
  // ============================================================================

  @Post('leaves')
  @RequirePermissions('hrm.employee.update')
  @ApiOperation({ summary: 'Submit a leave request' })
  async requestLeave(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RequestLeaveDto,
  ) {
    return this.hrmService.requestLeave(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Put('leaves/:id/approve')
  @RequirePermissions('hrm.employee.update')
  @ApiOperation({ summary: 'Approve a pending leave request' })
  async approveLeave(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.hrmService.approveLeave(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }

  // ============================================================================
  // PAYROLL
  // ============================================================================

  @Post('payroll/process')
  @RequirePermissions('hrm.employee.update')
  @ApiOperation({
    summary: 'Process salary payroll payment (posts balanced ledger entry)',
  })
  async processPayroll(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ProcessPayrollDto,
  ) {
    return this.hrmService.processPayroll(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }
}
