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
import { DoctorsService } from './doctors.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Doctors Module')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Post()
  @RequirePermissions('doctors.create')
  @ApiOperation({ summary: 'Create/Register new doctor' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateDoctorDto,
  ) {
    return this.doctorsService.create(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get()
  @RequirePermissions('doctors.view')
  @ApiOperation({ summary: 'Get list of doctors (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.doctorsService.findAll(BigInt(user.organizationId), query);
  }

  @Get(':id')
  @RequirePermissions('doctors.view')
  @ApiOperation({ summary: 'Get doctor details by ID' })
  async findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.doctorsService.findOne(BigInt(user.organizationId), BigInt(id));
  }

  @Put(':id')
  @RequirePermissions('doctors.update')
  @ApiOperation({ summary: 'Update doctor record details' })
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateDoctorDto,
  ) {
    return this.doctorsService.update(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  @Delete(':id')
  @RequirePermissions('doctors.delete')
  @ApiOperation({ summary: 'Soft delete doctor record' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.doctorsService.remove(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }
}
