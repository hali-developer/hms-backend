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
import { IpdService } from './ipd.service';
import {
  CreateAdmissionDto,
  DischargeAdmissionDto,
} from './dto/create-admission.dto';
import { CreateNursingNoteDto } from './dto/nursing-note.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Inpatient Department (IPD) Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('ipd')
export class IpdController {
  constructor(private readonly ipdService: IpdService) {}

  // ============================================================================
  // ADMISSIONS
  // ============================================================================

  @Post('admissions')
  @RequirePermissions('ipd.admission.create')
  @ApiOperation({ summary: 'Admit a patient (create admission record)' })
  async createAdmission(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAdmissionDto,
  ) {
    return this.ipdService.createAdmission(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('admissions')
  @RequirePermissions('ipd.admission.view')
  @ApiOperation({ summary: 'Get list of inpatient admissions' })
  @ApiPaginatedResponse(Object)
  async findAllAdmissions(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.ipdService.findAllAdmissions(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get('admissions/:id')
  @RequirePermissions('ipd.admission.view')
  @ApiOperation({ summary: 'Get admission detail by ID' })
  async findOneAdmission(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.ipdService.findOneAdmission(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Post('admissions/:id/discharge')
  @RequirePermissions('ipd.admission.update')
  @ApiOperation({
    summary: 'Process patient discharge and release allocated bed',
  })
  async dischargeAdmission(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: DischargeAdmissionDto,
  ) {
    return this.ipdService.dischargeAdmission(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  // ============================================================================
  // NURSING NOTES
  // ============================================================================

  @Post('admissions/:id/notes')
  @RequirePermissions('ipd.notes.create')
  @ApiOperation({ summary: 'Add a new nursing observation/progress note' })
  async addNursingNote(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CreateNursingNoteDto,
  ) {
    return this.ipdService.addNursingNote(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('admissions/:id/notes')
  @RequirePermissions('ipd.notes.view')
  @ApiOperation({ summary: 'Get all nursing notes for an admission' })
  async findNursingNotes(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.ipdService.findNursingNotes(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }
}
