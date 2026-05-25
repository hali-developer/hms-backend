import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import {
  CreateMedicineDto,
  CreateMedicineBatchDto,
} from './dto/create-medicine.dto';
import { CreatePharmacySaleDto } from './dto/create-sale.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class PharmacyService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // MEDICINES
  // ============================================================================

  async createMedicine(
    organizationId: bigint,
    dto: CreateMedicineDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.medicine.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Medicine with code ${dto.code} already exists`,
      );
    }

    return this.prisma.medicine.create({
      data: {
        organizationId,
        branchId,
        name: dto.name,
        genericName: dto.genericName,
        code: dto.code,
        categoryId: dto.categoryId ? BigInt(dto.categoryId) : null,
        manufacturer: dto.manufacturer,
        dosageForm: dto.dosageForm,
        strength: dto.strength,
        unitOfMeasure: dto.unitOfMeasure,
        reorderLevel: dto.reorderLevel ?? 0,
        price: new Decimal(dto.price),
        costPrice:
          dto.costPrice !== undefined
            ? new Decimal(dto.costPrice)
            : new Decimal(0),
        taxRateId: dto.taxRateId ? BigInt(dto.taxRateId) : null,
        isActive: dto.isActive ?? true,
        requiresPrescription: dto.requiresPrescription ?? true,
        isNarcotic: dto.isNarcotic ?? false,
        description: dto.description,
        createdBy: userId,
      },
    });
  }

  async findAllMedicines(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { genericName: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.medicine.count({ where }),
      this.prisma.medicine.findMany({
        where,
        skip,
        take,
        orderBy: { name: 'asc' },
        include: { batches: { where: { status: 'active' } } },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneMedicine(organizationId: bigint, id: bigint) {
    const medicine = await this.prisma.medicine.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { batches: true },
    });
    if (!medicine) {
      throw new NotFoundException(`Medicine with ID ${id} not found`);
    }
    return medicine;
  }

  async updateMedicine(
    organizationId: bigint,
    id: bigint,
    dto: any,
    userId?: bigint,
  ) {
    const medicine = await this.findOneMedicine(organizationId, id);

    if (dto.code && dto.code !== medicine.code) {
      const existing = await this.prisma.medicine.findFirst({
        where: {
          organizationId,
          code: dto.code,
          deletedAt: null,
          id: { not: id },
        },
      });
      if (existing) {
        throw new BadRequestException(
          `Medicine with code ${dto.code} already exists`,
        );
      }
    }

    return this.prisma.medicine.update({
      where: { id },
      data: {
        name: dto.name,
        genericName: dto.genericName,
        code: dto.code,
        categoryId: dto.categoryId ? BigInt(dto.categoryId) : undefined,
        manufacturer: dto.manufacturer,
        dosageForm: dto.dosageForm,
        strength: dto.strength,
        unitOfMeasure: dto.unitOfMeasure,
        reorderLevel: dto.reorderLevel,
        price: dto.price !== undefined ? new Decimal(dto.price) : undefined,
        costPrice:
          dto.costPrice !== undefined ? new Decimal(dto.costPrice) : undefined,
        taxRateId: dto.taxRateId ? BigInt(dto.taxRateId) : undefined,
        isActive: dto.isActive,
        requiresPrescription: dto.requiresPrescription,
        isNarcotic: dto.isNarcotic,
        description: dto.description,
        updatedBy: userId,
      },
    });
  }

  // ============================================================================
  // MEDICINE BATCHES
  // ============================================================================

  async addMedicineBatch(
    organizationId: bigint,
    medicineId: bigint,
    dto: CreateMedicineBatchDto,
  ) {
    const medicine = await this.prisma.medicine.findFirst({
      where: { id: medicineId, organizationId, deletedAt: null },
    });
    if (!medicine) {
      throw new NotFoundException(`Medicine with ID ${medicineId} not found`);
    }

    const existing = await this.prisma.medicineBatch.findFirst({
      where: { medicineId, batchNumber: dto.batchNumber },
    });
    if (existing) {
      throw new BadRequestException(
        `Batch ${dto.batchNumber} already exists for this medicine`,
      );
    }

    return this.prisma.medicineBatch.create({
      data: {
        medicineId,
        batchNumber: dto.batchNumber,
        expiryDate: new Date(dto.expiryDate),
        manufactureDate: dto.manufactureDate
          ? new Date(dto.manufactureDate)
          : null,
        quantity: dto.quantity,
        availableQty: dto.quantity,
        costPrice:
          dto.costPrice !== undefined
            ? new Decimal(dto.costPrice)
            : medicine.costPrice,
        sellingPrice:
          dto.sellingPrice !== undefined
            ? new Decimal(dto.sellingPrice)
            : medicine.price,
        supplierId: dto.supplierId ? BigInt(dto.supplierId) : null,
        status: 'active',
      },
    });
  }

  // ============================================================================
  // SALES / DISPENSING
  // ============================================================================

  private async generateSaleNumber(organizationId: bigint): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `TXN-${year}-`;
    const count = await this.prisma.pharmacySale.count({
      where: { organizationId, saleNumber: { startsWith: prefix } },
    });
    return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
  }

  async createSale(
    organizationId: bigint,
    dto: CreatePharmacySaleDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const saleNumber = await this.generateSaleNumber(organizationId);

    return this.prisma.$transaction(async (tx) => {
      let subtotal = new Decimal(0);
      let taxAmount = new Decimal(0);
      let discountAmount = new Decimal(0);
      let totalAmount = new Decimal(0);

      const itemsToCreate = [];

      for (const item of dto.items) {
        const medId = BigInt(item.medicineId);
        const medicine = await tx.medicine.findFirst({
          where: { id: medId, organizationId, deletedAt: null },
        });

        if (!medicine) {
          throw new NotFoundException(
            `Medicine ID ${item.medicineId} not found`,
          );
        }

        // Handle inventory reduction
        let batchId: bigint | null = null;
        if (item.batchId) {
          batchId = BigInt(item.batchId);
          const batch = await tx.medicineBatch.findUnique({
            where: { id: batchId },
          });
          if (!batch || batch.medicineId !== medId) {
            throw new NotFoundException(
              `Batch ID ${item.batchId} not found for medicine ${item.medicineId}`,
            );
          }
          if (batch.availableQty < item.quantity) {
            throw new BadRequestException(
              `Insufficient stock in Batch ${batch.batchNumber} (Available: ${batch.availableQty}, Requested: ${item.quantity})`,
            );
          }

          // Decrement batch availableQty
          await tx.medicineBatch.update({
            where: { id: batchId },
            data: { availableQty: { decrement: item.quantity } },
          });
        } else {
          // Auto-select oldest active batch with enough quantity (FIFO)
          const availableBatch = await tx.medicineBatch.findFirst({
            where: {
              medicineId: medId,
              status: 'active',
              availableQty: { gte: item.quantity },
            },
            orderBy: { expiryDate: 'asc' },
          });

          if (!availableBatch) {
            throw new BadRequestException(
              `No active batch found with sufficient stock for Medicine: ${medicine.name}`,
            );
          }

          batchId = availableBatch.id;
          // Decrement
          await tx.medicineBatch.update({
            where: { id: batchId },
            data: { availableQty: { decrement: item.quantity } },
          });
        }

        const lineSubtotal = new Decimal(item.quantity).times(item.unitPrice);
        const lineDiscount = item.discount
          ? new Decimal(item.discount)
          : new Decimal(0);
        const lineTax = item.taxAmount
          ? new Decimal(item.taxAmount)
          : new Decimal(0);
        const lineTotal = lineSubtotal.minus(lineDiscount).plus(lineTax);

        subtotal = subtotal.plus(lineSubtotal);
        discountAmount = discountAmount.plus(lineDiscount);
        taxAmount = taxAmount.plus(lineTax);
        totalAmount = totalAmount.plus(lineTotal);

        itemsToCreate.push({
          medicineId: medId,
          batchId,
          quantity: item.quantity,
          unitPrice: new Decimal(item.unitPrice),
          discount: lineDiscount,
          taxAmount: lineTax,
          totalAmount: lineTotal,
        });
      }

      // Create primary sale record
      const sale = await tx.pharmacySale.create({
        data: {
          organizationId,
          branchId,
          saleNumber,
          patientId: dto.patientId ? BigInt(dto.patientId) : null,
          prescriptionId: dto.prescriptionId
            ? BigInt(dto.prescriptionId)
            : null,
          subtotal,
          taxAmount,
          discountAmount,
          totalAmount,
          paymentMethod: dto.paymentMethod || 'cash',
          status: 'completed',
          notes: dto.notes,
          createdBy: userId,
          items: {
            create: itemsToCreate,
          },
        },
        include: {
          items: true,
        },
      });

      // If prescription ID is linked, mark prescription items as dispensed
      if (dto.prescriptionId) {
        const presId = BigInt(dto.prescriptionId);
        // Find match prescription items and update isDispensed
        for (const item of dto.items) {
          const medId = BigInt(item.medicineId);
          await tx.prescriptionItem.updateMany({
            where: {
              prescriptionId: presId,
              medicineId: medId,
            },
            data: {
              isDispensed: true,
            },
          });
        }
      }

      return sale;
    });
  }
}
