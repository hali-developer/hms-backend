import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OpdService } from './opd.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { CreateVisitDto } from './dto/create-visit.dto';
import { CreateVitalDto } from './dto/create-vital.dto';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('OPD & Clinical Module')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('opd')
export class OpdController {
  constructor(private readonly opdService: OpdService) {}

  // ============================================================================
  // APPOINTMENTS ENDPOINTS
  // ============================================================================

  @Post('appointments')
  @RequirePermissions('opd.create')
  @ApiOperation({ summary: 'Schedule new patient appointment' })
  async createAppointment(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAppointmentDto,
  ) {
    return this.opdService.createAppointment(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('appointments')
  @RequirePermissions('opd.view')
  @ApiOperation({ summary: 'Get appointments list (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllAppointments(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.opdService.findAllAppointments(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get('appointments/:id')
  @RequirePermissions('opd.view')
  @ApiOperation({ summary: 'Get appointment details by ID' })
  async findOneAppointment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.opdService.findOneAppointment(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('appointments/:id')
  @RequirePermissions('opd.update')
  @ApiOperation({ summary: 'Update appointment scheduling details' })
  async updateAppointment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.opdService.updateAppointment(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  @Post('appointments/:id/cancel')
  @RequirePermissions('opd.update')
  @ApiOperation({ summary: 'Cancel a scheduled appointment' })
  async cancelAppointment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.opdService.cancelAppointment(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }

  // ============================================================================
  // VISITS ENDPOINTS
  // ============================================================================

  @Post('visits')
  @RequirePermissions('opd.create')
  @ApiOperation({
    summary: 'Create a new clinical visit (medical record chart)',
  })
  async createVisit(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateVisitDto,
  ) {
    return this.opdService.createVisit(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('visits')
  @RequirePermissions('opd.view')
  @ApiOperation({ summary: 'Get clinical visits list (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllVisits(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.opdService.findAllVisits(BigInt(user.organizationId), query);
  }

  @Get('visits/:id')
  @RequirePermissions('opd.view')
  @ApiOperation({ summary: 'Get clinical visit details by ID' })
  async findOneVisit(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.opdService.findOneVisit(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('visits/:id')
  @RequirePermissions('opd.update')
  @ApiOperation({ summary: 'Update clinical visit record details' })
  async updateVisit(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.opdService.updateVisit(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  // ============================================================================
  // VITALS ENDPOINTS
  // ============================================================================

  @Post('vitals')
  @RequirePermissions('opd.create')
  @ApiOperation({ summary: 'Record patient vital signs' })
  async createVital(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateVitalDto,
  ) {
    return this.opdService.createVital(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('patients/:patientId/vitals')
  @RequirePermissions('opd.view')
  @ApiOperation({ summary: 'Get vital signs log for a patient (paginated)' })
  @ApiPaginatedResponse(Object)
  async getPatientVitals(
    @CurrentUser() user: AuthenticatedUser,
    @Param('patientId') patientId: string,
    @Query() query: PaginationDto,
  ) {
    return this.opdService.getPatientVitals(
      BigInt(user.organizationId),
      BigInt(patientId),
      query,
    );
  }

  // ============================================================================
  // PRESCRIPTIONS ENDPOINTS
  // ============================================================================

  @Post('prescriptions')
  @RequirePermissions('opd.create')
  @ApiOperation({ summary: 'Write a medical prescription' })
  async createPrescription(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePrescriptionDto,
  ) {
    return this.opdService.createPrescription(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('prescriptions/:id')
  @RequirePermissions('opd.view')
  @ApiOperation({ summary: 'Get prescription details by ID' })
  async getPrescription(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.opdService.getPrescription(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }
}
