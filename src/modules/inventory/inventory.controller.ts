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
import { InventoryService } from './inventory.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import {
  CreateInventoryItemDto,
  RecordMovementDto,
} from './dto/record-movement.dto';
import { CreateVendorDto } from './dto/create-vendor.dto';
import {
  CreatePurchaseOrderDto,
  ReceivePurchaseOrderDto,
} from './dto/create-po.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Inventory & Procurement Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  // ============================================================================
  // WAREHOUSES
  // ============================================================================

  @Post('warehouses')
  @RequirePermissions('inventory.warehouse.create')
  @ApiOperation({ summary: 'Register a new warehouse' })
  async createWarehouse(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWarehouseDto,
  ) {
    return this.inventoryService.createWarehouse(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('warehouses')
  @RequirePermissions('inventory.warehouse.view')
  @ApiOperation({ summary: 'Get list of warehouses' })
  @ApiPaginatedResponse(Object)
  async findAllWarehouses(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.inventoryService.findAllWarehouses(
      BigInt(user.organizationId),
      query,
    );
  }

  // ============================================================================
  // ITEMS & MOVEMENTS
  // ============================================================================

  @Post('items')
  @RequirePermissions('inventory.item.create')
  @ApiOperation({ summary: 'Register a stockable item SKU in a warehouse' })
  async createInventoryItem(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateInventoryItemDto,
  ) {
    return this.inventoryService.createInventoryItem(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('warehouses/:id/items')
  @RequirePermissions('inventory.item.view')
  @ApiOperation({ summary: 'Get list of stock items in a warehouse' })
  @ApiPaginatedResponse(Object)
  async findInventoryItems(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') warehouseId: string,
    @Query() query: PaginationDto,
  ) {
    return this.inventoryService.findInventoryItems(
      BigInt(user.organizationId),
      BigInt(warehouseId),
      query,
    );
  }

  @Post('movements')
  @RequirePermissions('inventory.item.update')
  @ApiOperation({ summary: 'Log a manual stock movement (In/Out/Adjustment)' })
  async recordMovement(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RecordMovementDto,
  ) {
    return this.inventoryService.recordMovement(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  // ============================================================================
  // VENDORS
  // ============================================================================

  @Post('vendors')
  @RequirePermissions('inventory.vendor.create')
  @ApiOperation({ summary: 'Add procurement supplier/vendor' })
  async createVendor(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateVendorDto,
  ) {
    return this.inventoryService.createVendor(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('vendors')
  @RequirePermissions('inventory.vendor.view')
  @ApiOperation({ summary: 'List suppliers/vendors' })
  @ApiPaginatedResponse(Object)
  async findAllVendors(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.inventoryService.findAllVendors(
      BigInt(user.organizationId),
      query,
    );
  }

  // ============================================================================
  // PURCHASE ORDERS
  // ============================================================================

  @Post('purchase-orders')
  @RequirePermissions('inventory.po.create')
  @ApiOperation({ summary: 'Raise/Create a Purchase Order' })
  async createPurchaseOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePurchaseOrderDto,
  ) {
    return this.inventoryService.createPurchaseOrder(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('purchase-orders')
  @RequirePermissions('inventory.po.view')
  @ApiOperation({ summary: 'Get list of purchase orders' })
  @ApiPaginatedResponse(Object)
  async findAllPurchaseOrders(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.inventoryService.findAllPurchaseOrders(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get('purchase-orders/:id')
  @RequirePermissions('inventory.po.view')
  @ApiOperation({ summary: 'Get PO details' })
  async findOnePurchaseOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.inventoryService.findOnePurchaseOrder(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('purchase-orders/:id/receive')
  @RequirePermissions('inventory.po.update')
  @ApiOperation({
    summary: 'Record items received on a PO (updates warehouse stock)',
  })
  async receivePurchaseOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: ReceivePurchaseOrderDto,
  ) {
    return this.inventoryService.receivePurchaseOrder(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }
}
