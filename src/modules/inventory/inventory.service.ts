import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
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
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // WAREHOUSES
  // ============================================================================

  async createWarehouse(
    organizationId: bigint,
    dto: CreateWarehouseDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.warehouse.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Warehouse with code ${dto.code} already exists`,
      );
    }

    return this.prisma.warehouse.create({
      data: {
        organizationId,
        branchId,
        name: dto.name,
        code: dto.code,
        address: dto.address,
        isActive: dto.isActive ?? true,
        createdBy: userId,
      },
    });
  }

  async findAllWarehouses(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.warehouse.count({ where }),
      this.prisma.warehouse.findMany({
        where,
        skip,
        take,
        orderBy: { code: 'asc' },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  // ============================================================================
  // INVENTORY ITEMS
  // ============================================================================

  async createInventoryItem(
    organizationId: bigint,
    dto: CreateInventoryItemDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const warehouseId = BigInt(dto.warehouseId);
    const warehouse = await this.prisma.warehouse.findFirst({
      where: { id: warehouseId, organizationId, deletedAt: null },
    });
    if (!warehouse) {
      throw new NotFoundException(
        `Warehouse with ID ${dto.warehouseId} not found`,
      );
    }

    const existing = await this.prisma.inventoryItem.findFirst({
      where: { warehouseId, itemCode: dto.itemCode, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Item with code ${dto.itemCode} already exists in warehouse ${warehouse.name}`,
      );
    }

    return this.prisma.inventoryItem.create({
      data: {
        organizationId,
        branchId,
        warehouseId,
        itemName: dto.itemName,
        itemCode: dto.itemCode,
        reorderLevel: dto.reorderLevel ?? 0,
        unitOfMeasure: dto.unitOfMeasure,
        costPrice: dto.costPrice ? new Decimal(dto.costPrice) : new Decimal(0),
        quantity: 0,
        isActive: true,
        createdBy: userId,
      },
    });
  }

  async findInventoryItems(
    organizationId: bigint,
    warehouseId: bigint,
    query: PaginationDto,
  ) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, warehouseId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { itemName: { contains: query.search, mode: 'insensitive' } },
        { itemCode: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.inventoryItem.count({ where }),
      this.prisma.inventoryItem.findMany({
        where,
        skip,
        take,
        orderBy: { itemName: 'asc' },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async recordMovement(
    organizationId: bigint,
    dto: RecordMovementDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const itemId = BigInt(dto.inventoryItemId);

    const item = await this.prisma.inventoryItem.findFirst({
      where: { id: itemId, organizationId, deletedAt: null },
    });
    if (!item) {
      throw new NotFoundException(
        `Inventory item ID ${dto.inventoryItemId} not found`,
      );
    }

    let qtyChange = dto.quantity;
    if (dto.movementType === 'out') {
      qtyChange = -dto.quantity;
    } else if (dto.movementType === 'adjustment') {
      // Adjustment directly sets or offsets stock. For simplicity we record quantity differential.
      qtyChange = dto.quantity; // positive increments, negative decrements
    }

    if (dto.movementType === 'out' && item.quantity < dto.quantity) {
      throw new BadRequestException(
        `Insufficient stock for item ${item.itemName} (Available: ${item.quantity}, Requested: ${dto.quantity})`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      // Log movement
      const movement = await tx.inventoryMovement.create({
        data: {
          organizationId,
          branchId,
          inventoryItemId: itemId,
          movementType: dto.movementType,
          quantity: dto.quantity,
          reference: dto.reference,
          sourceModule: dto.sourceModule,
          sourceId: dto.sourceId,
          notes: dto.notes,
          createdBy: userId,
        },
      });

      // Update inventory item qty
      await tx.inventoryItem.update({
        where: { id: itemId },
        data: {
          quantity: {
            increment: qtyChange,
          },
        },
      });

      return movement;
    });
  }

  // ============================================================================
  // VENDORS
  // ============================================================================

  async createVendor(
    organizationId: bigint,
    dto: CreateVendorDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.vendor.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Vendor with code ${dto.code} already exists`,
      );
    }

    return this.prisma.vendor.create({
      data: {
        organizationId,
        branchId,
        name: dto.name,
        code: dto.code,
        contactPerson: dto.contactPerson,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        country: dto.country,
        taxId: dto.taxId,
        paymentTerms: dto.paymentTerms,
        isActive: dto.isActive ?? true,
        createdBy: userId,
      },
    });
  }

  async findAllVendors(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.vendor.count({ where }),
      this.prisma.vendor.findMany({
        where,
        skip,
        take,
        orderBy: { name: 'asc' },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  // ============================================================================
  // PURCHASE ORDERS (PO)
  // ============================================================================

  private async generatePONumber(organizationId: bigint): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `PO-${year}-`;
    const count = await this.prisma.purchaseOrder.count({
      where: { organizationId, orderNumber: { startsWith: prefix } },
    });
    return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
  }

  async createPurchaseOrder(
    organizationId: bigint,
    dto: CreatePurchaseOrderDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const vendorId = BigInt(dto.vendorId);
    const vendor = await this.prisma.vendor.findFirst({
      where: { id: vendorId, organizationId, deletedAt: null },
    });
    if (!vendor) {
      throw new NotFoundException(`Vendor with ID ${dto.vendorId} not found`);
    }

    const orderNumber = await this.generatePONumber(organizationId);

    let subtotal = new Decimal(0);
    let taxAmount = new Decimal(0);
    let totalAmount = new Decimal(0);

    const itemsData = dto.items.map((item) => {
      const lineTax = item.taxAmount
        ? new Decimal(item.taxAmount)
        : new Decimal(0);
      const lineSubtotal = new Decimal(item.quantity).times(item.unitPrice);
      const lineTotal = lineSubtotal.plus(lineTax);

      subtotal = subtotal.plus(lineSubtotal);
      taxAmount = taxAmount.plus(lineTax);
      totalAmount = totalAmount.plus(lineTotal);

      return {
        itemName: item.itemName,
        itemCode: item.itemCode,
        quantity: item.quantity,
        unitPrice: new Decimal(item.unitPrice),
        taxAmount: lineTax,
        totalAmount: lineTotal,
      };
    });

    return this.prisma.purchaseOrder.create({
      data: {
        organizationId,
        branchId,
        orderNumber,
        orderDate: new Date(),
        vendorId,
        status: 'approved', // Auto-approved for core demo flow
        subtotal,
        taxAmount,
        totalAmount,
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
        notes: dto.notes,
        createdBy: userId,
        items: {
          create: itemsData,
        },
      },
      include: {
        items: true,
      },
    });
  }

  async receivePurchaseOrder(
    organizationId: bigint,
    poId: bigint,
    dto: ReceivePurchaseOrderDto,
    userId?: bigint,
  ) {
    const po = await this.prisma.purchaseOrder.findFirst({
      where: { id: poId, organizationId, deletedAt: null },
      include: { items: true },
    });

    if (!po) {
      throw new NotFoundException(`Purchase Order with ID ${poId} not found`);
    }

    return this.prisma.$transaction(async (tx) => {
      let allReceived = true;

      for (const itemDto of dto.items) {
        const itemId = BigInt(itemDto.itemId);
        const poItem = po.items.find((x) => x.id === itemId);

        if (!poItem) {
          throw new NotFoundException(
            `PO Item with ID ${itemDto.itemId} not found on this PO`,
          );
        }

        const newReceivedQty = poItem.receivedQty + itemDto.receivedQty;
        if (newReceivedQty > poItem.quantity) {
          throw new BadRequestException(
            `Received quantity (${newReceivedQty}) exceeds ordered quantity (${poItem.quantity}) for item ${poItem.itemName}`,
          );
        }

        if (newReceivedQty < poItem.quantity) {
          allReceived = false;
        }

        // Update PO item received quantity
        await tx.purchaseOrderItem.update({
          where: { id: itemId },
          data: { receivedQty: newReceivedQty },
        });

        // Add to inventory
        if (poItem.itemCode) {
          const warehouseId = BigInt(itemDto.warehouseId);
          // Find or create inventory item in that warehouse
          let invItem = await tx.inventoryItem.findFirst({
            where: { warehouseId, itemCode: poItem.itemCode, deletedAt: null },
          });

          if (!invItem) {
            invItem = await tx.inventoryItem.create({
              data: {
                organizationId,
                branchId: po.branchId,
                warehouseId,
                itemName: poItem.itemName,
                itemCode: poItem.itemCode,
                quantity: 0,
                costPrice: poItem.unitPrice,
                createdBy: userId,
              },
            });
          }

          // Log movement
          await tx.inventoryMovement.create({
            data: {
              organizationId,
              branchId: po.branchId,
              inventoryItemId: invItem.id,
              movementType: 'in',
              quantity: itemDto.receivedQty,
              reference: po.orderNumber,
              sourceModule: 'purchase',
              sourceId: po.id.toString(),
              notes: `Received from PO ${po.orderNumber}`,
              createdBy: userId,
            },
          });

          // Increment inventory item qty
          await tx.inventoryItem.update({
            where: { id: invItem.id },
            data: {
              quantity: { increment: itemDto.receivedQty },
            },
          });
        }
      }

      // Update PO Status
      const status = allReceived ? 'received' : 'partial';
      return tx.purchaseOrder.update({
        where: { id: poId },
        data: {
          status,
          receivedDate: new Date(),
          updatedBy: userId,
        },
        include: {
          items: true,
        },
      });
    });
  }

  async findAllPurchaseOrders(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.orderNumber = { contains: query.search, mode: 'insensitive' };
    }

    const [total, items] = await Promise.all([
      this.prisma.purchaseOrder.count({ where }),
      this.prisma.purchaseOrder.findMany({
        where,
        skip,
        take,
        orderBy: { orderDate: 'desc' },
        include: {
          vendor: true,
          items: true,
        },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOnePurchaseOrder(organizationId: bigint, id: bigint) {
    const po = await this.prisma.purchaseOrder.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        vendor: true,
        items: true,
      },
    });
    if (!po) {
      throw new NotFoundException(`Purchase Order with ID ${id} not found`);
    }
    return po;
  }
}
