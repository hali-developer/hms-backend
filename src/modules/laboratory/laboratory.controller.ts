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
import { LaboratoryService } from './laboratory.service';
import {
  CreateLabCategoryDto,
  CreateLabTestDto,
} from './dto/create-lab-test.dto';
import { CreateLabOrderDto } from './dto/create-lab-order.dto';
import { RecordLabResultDto } from './dto/record-lab-result.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Laboratory Information System (LIS)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('laboratory')
export class LaboratoryController {
  constructor(private readonly laboratoryService: LaboratoryService) {}

  // ============================================================================
  // CATEGORIES
  // ============================================================================

  @Post('categories')
  @RequirePermissions('laboratory.create')
  @ApiOperation({ summary: 'Create a lab test category' })
  async createCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateLabCategoryDto,
  ) {
    return this.laboratoryService.createCategory(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('categories')
  @RequirePermissions('laboratory.view')
  @ApiOperation({ summary: 'Get list of categories (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllCategories(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.laboratoryService.findAllCategories(
      BigInt(user.organizationId),
      query,
    );
  }

  // ============================================================================
  // CATALOG
  // ============================================================================

  @Post('tests')
  @RequirePermissions('laboratory.create')
  @ApiOperation({ summary: 'Add a new lab test catalog definition' })
  async createLabTest(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateLabTestDto,
  ) {
    return this.laboratoryService.createLabTest(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('tests')
  @RequirePermissions('laboratory.view')
  @ApiOperation({ summary: 'Get list of catalog tests (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllLabTests(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.laboratoryService.findAllLabTests(
      BigInt(user.organizationId),
      query,
    );
  }

  // ============================================================================
  // LAB ORDERS
  // ============================================================================

  @Post('orders')
  @RequirePermissions('laboratory.create')
  @ApiOperation({ summary: 'Place a new lab investigation order' })
  async createLabOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateLabOrderDto,
  ) {
    return this.laboratoryService.createLabOrder(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('orders')
  @RequirePermissions('laboratory.view')
  @ApiOperation({ summary: 'Get lab orders list (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllLabOrders(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.laboratoryService.findAllLabOrders(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get('orders/:id')
  @RequirePermissions('laboratory.view')
  @ApiOperation({ summary: 'Get order details, samples, and results' })
  async findOneLabOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.laboratoryService.findOneLabOrder(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  // ============================================================================
  // SAMPLING & RESULTS
  // ============================================================================

  @Post('orders/:id/collect-sample')
  @RequirePermissions('laboratory.update')
  @ApiOperation({ summary: 'Record specimen collection for an order' })
  async collectSample(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body('sampleType') sampleType: string,
  ) {
    return this.laboratoryService.collectSample(
      BigInt(user.organizationId),
      BigInt(id),
      sampleType,
      BigInt(user.id),
    );
  }

  @Post('items/:itemId/results')
  @RequirePermissions('laboratory.update')
  @ApiOperation({ summary: 'Log raw parameters readings for a test' })
  async recordResults(
    @CurrentUser() user: AuthenticatedUser,
    @Param('itemId') itemId: string,
    @Body() dto: RecordLabResultDto,
  ) {
    return this.laboratoryService.recordResults(
      BigInt(user.organizationId),
      BigInt(itemId),
      dto,
      BigInt(user.id),
    );
  }
}
