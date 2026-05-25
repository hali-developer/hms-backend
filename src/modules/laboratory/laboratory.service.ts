import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import {
  CreateLabCategoryDto,
  CreateLabTestDto,
} from './dto/create-lab-test.dto';
import { CreateLabOrderDto } from './dto/create-lab-order.dto';
import { RecordLabResultDto } from './dto/record-lab-result.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class LaboratoryService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // CATEGORIES
  // ============================================================================

  async createCategory(
    organizationId: bigint,
    dto: CreateLabCategoryDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.labTestCategory.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Lab category with code ${dto.code} already exists`,
      );
    }

    return this.prisma.labTestCategory.create({
      data: {
        organizationId,
        branchId,
        name: dto.name,
        code: dto.code,
        isActive: dto.isActive ?? true,
        createdBy: userId,
      },
    });
  }

  async findAllCategories(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.labTestCategory.count({ where }),
      this.prisma.labTestCategory.findMany({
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
  // LAB TEST CATALOG
  // ============================================================================

  async createLabTest(
    organizationId: bigint,
    dto: CreateLabTestDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.labTestCatalog.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Lab test with code ${dto.code} already exists`,
      );
    }

    let categoryId: bigint | null = null;
    if (dto.categoryId) {
      categoryId = BigInt(dto.categoryId);
      const category = await this.prisma.labTestCategory.findFirst({
        where: { id: categoryId, organizationId, deletedAt: null },
      });
      if (!category) {
        throw new NotFoundException(
          `Category with ID ${dto.categoryId} not found`,
        );
      }
    }

    let departmentId: bigint | null = null;
    if (dto.departmentId) {
      departmentId = BigInt(dto.departmentId);
      const department = await this.prisma.department.findFirst({
        where: { id: departmentId, organizationId, deletedAt: null },
      });
      if (!department) {
        throw new NotFoundException(
          `Department with ID ${dto.departmentId} not found`,
        );
      }
    }

    const paramsData = dto.parameters.map((p) => ({
      name: p.name,
      code: p.code,
      unit: p.unit,
      normalRangeMale: p.normalRangeMale,
      normalRangeFemale: p.normalRangeFemale,
      normalRangeChild: p.normalRangeChild,
      dataType: p.dataType || 'numeric',
      sortOrder: p.sortOrder || 0,
    }));

    return this.prisma.labTestCatalog.create({
      data: {
        organizationId,
        branchId,
        name: dto.name,
        code: dto.code,
        categoryId,
        departmentId,
        sampleType: dto.sampleType,
        price: new Decimal(dto.price),
        turnaroundTime: dto.turnaroundTime,
        description: dto.description,
        instructions: dto.instructions,
        isActive: dto.isActive ?? true,
        createdBy: userId,
        parameters: {
          create: paramsData,
        },
      },
      include: {
        parameters: true,
      },
    });
  }

  async findAllLabTests(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.labTestCatalog.count({ where }),
      this.prisma.labTestCatalog.findMany({
        where,
        skip,
        take,
        orderBy: { code: 'asc' },
        include: { parameters: true },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  // ============================================================================
  // LAB ORDERS
  // ============================================================================

  private async generateOrderNumber(organizationId: bigint): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `LAB-${year}-`;
    const count = await this.prisma.labOrder.count({
      where: { organizationId, orderNumber: { startsWith: prefix } },
    });
    return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
  }

  async createLabOrder(
    organizationId: bigint,
    dto: CreateLabOrderDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const patientId = BigInt(dto.patientId);

    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, organizationId, deletedAt: null },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with ID ${dto.patientId} not found`);
    }

    let visitId: bigint | null = null;
    if (dto.visitId) {
      visitId = BigInt(dto.visitId);
      const visit = await this.prisma.visit.findFirst({
        where: { id: visitId, organizationId, deletedAt: null },
      });
      if (!visit) {
        throw new NotFoundException(`Visit with ID ${dto.visitId} not found`);
      }
    }

    let admissionId: bigint | null = null;
    if (dto.admissionId) {
      admissionId = BigInt(dto.admissionId);
      const admission = await this.prisma.admission.findFirst({
        where: { id: admissionId, organizationId, deletedAt: null },
      });
      if (!admission) {
        throw new NotFoundException(
          `Admission with ID ${dto.admissionId} not found`,
        );
      }
    }

    const orderNumber = await this.generateOrderNumber(organizationId);

    // Verify lab tests catalog items exist
    const testItemsData = [];
    for (const testIdStr of dto.testIds) {
      const tId = BigInt(testIdStr);
      const catalogItem = await this.prisma.labTestCatalog.findFirst({
        where: { id: tId, organizationId, deletedAt: null },
      });
      if (!catalogItem) {
        throw new NotFoundException(
          `Lab test catalog item ${testIdStr} not found`,
        );
      }
      testItemsData.push({
        labTestId: tId,
        status: 'pending',
      });
    }

    return this.prisma.labOrder.create({
      data: {
        organizationId,
        branchId,
        patientId,
        visitId,
        admissionId,
        orderedBy: userId || BigInt(0),
        orderNumber,
        priority: dto.priority || 'normal',
        status: 'ordered',
        clinicalInfo: dto.clinicalInfo,
        createdBy: userId,
        items: {
          create: testItemsData,
        },
      },
      include: {
        items: true,
      },
    });
  }

  async findAllLabOrders(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.orderNumber = { contains: query.search, mode: 'insensitive' };
    }

    const [total, items] = await Promise.all([
      this.prisma.labOrder.count({ where }),
      this.prisma.labOrder.findMany({
        where,
        skip,
        take,
        orderBy: { orderDate: 'desc' },
        include: {
          patient: true,
          items: true,
        },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneLabOrder(organizationId: bigint, id: bigint) {
    const order = await this.prisma.labOrder.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        patient: true,
        visit: true,
        samples: true,
        items: {
          include: {
            results: true,
          },
        },
      },
    });
    if (!order) {
      throw new NotFoundException(`Lab order with ID ${id} not found`);
    }
    return order;
  }

  // ============================================================================
  // SAMPLES & RESULTS
  // ============================================================================

  async collectSample(
    organizationId: bigint,
    orderId: bigint,
    sampleType: string,
    userId?: bigint,
  ) {
    const order = await this.prisma.labOrder.findFirst({
      where: { id: orderId, organizationId, deletedAt: null },
    });
    if (!order) {
      throw new NotFoundException(`Lab order with ID ${orderId} not found`);
    }

    const sampleCount = await this.prisma.labSample.count({
      where: { labOrderId: orderId },
    });
    const sampleNumber = `${order.orderNumber}-SMP-${sampleCount + 1}`;

    return this.prisma.$transaction(async (tx) => {
      const sample = await tx.labSample.create({
        data: {
          labOrderId: orderId,
          sampleNumber,
          sampleType,
          collectedAt: new Date(),
          collectedBy: userId,
          status: 'collected',
        },
      });

      await tx.labOrder.update({
        where: { id: orderId },
        data: { status: 'sample_collected' },
      });

      return sample;
    });
  }

  async recordResults(
    organizationId: bigint,
    itemId: bigint,
    dto: RecordLabResultDto,
    userId?: bigint,
  ) {
    const orderItem = await this.prisma.labOrderItem.findFirst({
      where: { id: itemId, labOrder: { organizationId, deletedAt: null } },
      include: { labOrder: true },
    });

    if (!orderItem) {
      throw new NotFoundException(`Lab order item ID ${itemId} not found`);
    }

    const resultsData = dto.results.map((res) => ({
      labOrderItemId: itemId,
      parameterId: BigInt(res.parameterId),
      parameterName: res.parameterName,
      value: res.value,
      unit: res.unit,
      normalRange: res.normalRange,
      isAbnormal: res.isAbnormal ?? false,
      remarks: res.remarks,
      status: 'pending',
    }));

    return this.prisma.$transaction(async (tx) => {
      // Create result records
      await tx.labResult.createMany({
        data: resultsData,
      });

      // Update item status to processing
      await tx.labOrderItem.update({
        where: { id: itemId },
        data: { status: 'processing' },
      });

      // Update parent order status
      await tx.labOrder.update({
        where: { id: orderItem.labOrderId },
        data: { status: 'processing' },
      });

      return tx.labOrderItem.findUnique({
        where: { id: itemId },
        include: { results: true },
      });
    });
  }
}
