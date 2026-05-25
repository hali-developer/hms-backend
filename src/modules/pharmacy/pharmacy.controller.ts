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
import { PharmacyService } from './pharmacy.service';
import {
  CreateMedicineDto,
  CreateMedicineBatchDto,
} from './dto/create-medicine.dto';
import { CreatePharmacySaleDto } from './dto/create-sale.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Pharmacy & Dispensing Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('pharmacy')
export class PharmacyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  // ============================================================================
  // MEDICINES
  // ============================================================================

  @Post('medicines')
  @RequirePermissions('pharmacy.create')
  @ApiOperation({ summary: 'Register/Add new medicine' })
  async createMedicine(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMedicineDto,
  ) {
    return this.pharmacyService.createMedicine(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('medicines')
  @RequirePermissions('pharmacy.view')
  @ApiOperation({ summary: 'Get list of medicines (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllMedicines(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.pharmacyService.findAllMedicines(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get('medicines/:id')
  @RequirePermissions('pharmacy.view')
  @ApiOperation({ summary: 'Get medicine profile and batch inventories' })
  async findOneMedicine(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.pharmacyService.findOneMedicine(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('medicines/:id')
  @RequirePermissions('pharmacy.update')
  @ApiOperation({ summary: 'Update medicine details' })
  async updateMedicine(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.pharmacyService.updateMedicine(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  // ============================================================================
  // BATCHES
  // ============================================================================

  @Post('medicines/:id/batches')
  @RequirePermissions('pharmacy.create')
  @ApiOperation({ summary: 'Add a new inventory batch to a medicine' })
  async addMedicineBatch(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CreateMedicineBatchDto,
  ) {
    return this.pharmacyService.addMedicineBatch(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
    );
  }

  // ============================================================================
  // SALES
  // ============================================================================

  @Post('sales')
  @RequirePermissions('pharmacy.create')
  @ApiOperation({ summary: 'Process pharmacy sale / dispense prescription' })
  async createSale(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePharmacySaleDto,
  ) {
    return this.pharmacyService.createSale(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }
}
