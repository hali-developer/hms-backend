import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateWardDto } from './dto/create-ward.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { CreateBedDto } from './dto/create-bed.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class FacilityService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // WARDS
  // ============================================================================

  async createWard(
    organizationId: bigint,
    dto: CreateWardDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const existing = await this.prisma.ward.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Ward with code ${dto.code} already exists`,
      );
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

    return this.prisma.ward.create({
      data: {
        organizationId,
        branchId,
        name: dto.name,
        code: dto.code,
        floor: dto.floor,
        wardType: dto.wardType,
        departmentId,
        isActive: dto.isActive ?? true,
        createdBy: userId,
      },
    });
  }

  async findAllWards(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.ward.count({ where }),
      this.prisma.ward.findMany({
        where,
        skip,
        take,
        orderBy: { name: 'asc' },
        include: { department: true },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneWard(organizationId: bigint, id: bigint) {
    const ward = await this.prisma.ward.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        rooms: {
          where: { deletedAt: null },
          include: { beds: { where: { deletedAt: null } } },
        },
      },
    });
    if (!ward) {
      throw new NotFoundException(`Ward with ID ${id} not found`);
    }
    return ward;
  }

  async updateWard(
    organizationId: bigint,
    id: bigint,
    dto: any,
    userId?: bigint,
  ) {
    const ward = await this.findOneWard(organizationId, id);

    if (dto.code && dto.code !== ward.code) {
      const existing = await this.prisma.ward.findFirst({
        where: {
          organizationId,
          code: dto.code,
          deletedAt: null,
          id: { not: id },
        },
      });
      if (existing) {
        throw new BadRequestException(
          `Ward with code ${dto.code} already exists`,
        );
      }
    }

    let departmentId = ward.departmentId;
    if (dto.departmentId !== undefined) {
      if (dto.departmentId === null || dto.departmentId === '') {
        departmentId = null;
      } else {
        const targetDeptId = BigInt(dto.departmentId);
        const department = await this.prisma.department.findFirst({
          where: { id: targetDeptId, organizationId, deletedAt: null },
        });
        if (!department) {
          throw new NotFoundException(
            `Department with ID ${dto.departmentId} not found`,
          );
        }
        departmentId = targetDeptId;
      }
    }

    return this.prisma.ward.update({
      where: { id },
      data: {
        name: dto.name,
        code: dto.code,
        floor: dto.floor,
        wardType: dto.wardType,
        departmentId,
        isActive: dto.isActive,
        updatedBy: userId,
      },
    });
  }

  async removeWard(organizationId: bigint, id: bigint, userId?: bigint) {
    await this.findOneWard(organizationId, id);
    const hasRooms = await this.prisma.room.findFirst({
      where: { wardId: id, organizationId, deletedAt: null },
    });
    if (hasRooms) {
      throw new BadRequestException(
        'Cannot delete a ward containing active rooms',
      );
    }

    return this.prisma.ward.update({
      where: { id },
      data: { deletedAt: new Date(), updatedBy: userId },
    });
  }

  // ============================================================================
  // ROOMS
  // ============================================================================

  async createRoom(
    organizationId: bigint,
    dto: CreateRoomDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const wardId = BigInt(dto.wardId);
    const ward = await this.prisma.ward.findFirst({
      where: { id: wardId, organizationId, deletedAt: null },
    });
    if (!ward) {
      throw new NotFoundException(`Ward with ID ${dto.wardId} not found`);
    }

    const existing = await this.prisma.room.findFirst({
      where: { wardId, roomNumber: dto.roomNumber, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Room number ${dto.roomNumber} already exists in this ward`,
      );
    }

    return this.prisma.room.create({
      data: {
        organizationId,
        branchId,
        wardId,
        roomNumber: dto.roomNumber,
        roomType: dto.roomType,
        floor: dto.floor,
        dailyRate:
          dto.dailyRate !== undefined ? new Decimal(dto.dailyRate) : null,
        isActive: dto.isActive ?? true,
        createdBy: userId,
      },
    });
  }

  async findAllRooms(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.roomNumber = { contains: query.search, mode: 'insensitive' };
    }

    const [total, items] = await Promise.all([
      this.prisma.room.count({ where }),
      this.prisma.room.findMany({
        where,
        skip,
        take,
        orderBy: { roomNumber: 'asc' },
        include: { ward: true },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneRoom(organizationId: bigint, id: bigint) {
    const room = await this.prisma.room.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        ward: true,
        beds: { where: { deletedAt: null } },
      },
    });
    if (!room) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }
    return room;
  }

  async updateRoom(
    organizationId: bigint,
    id: bigint,
    dto: any,
    userId?: bigint,
  ) {
    const room = await this.findOneRoom(organizationId, id);

    let wardId = room.wardId;
    if (dto.wardId) {
      const targetWardId = BigInt(dto.wardId);
      const ward = await this.prisma.ward.findFirst({
        where: { id: targetWardId, organizationId, deletedAt: null },
      });
      if (!ward) {
        throw new NotFoundException(`Ward with ID ${dto.wardId} not found`);
      }
      wardId = targetWardId;
    }

    if (dto.roomNumber || dto.wardId) {
      const roomNumber = dto.roomNumber || room.roomNumber;
      const existing = await this.prisma.room.findFirst({
        where: { wardId, roomNumber, deletedAt: null, id: { not: id } },
      });
      if (existing) {
        throw new BadRequestException(
          `Room number ${roomNumber} already exists in the destination ward`,
        );
      }
    }

    return this.prisma.room.update({
      where: { id },
      data: {
        wardId,
        roomNumber: dto.roomNumber,
        roomType: dto.roomType,
        floor: dto.floor,
        dailyRate:
          dto.dailyRate !== undefined ? new Decimal(dto.dailyRate) : undefined,
        isActive: dto.isActive,
        updatedBy: userId,
      },
    });
  }

  async removeRoom(organizationId: bigint, id: bigint, userId?: bigint) {
    await this.findOneRoom(organizationId, id);
    const hasBeds = await this.prisma.bed.findFirst({
      where: { roomId: id, organizationId, deletedAt: null },
    });
    if (hasBeds) {
      throw new BadRequestException(
        'Cannot delete a room containing active beds',
      );
    }

    return this.prisma.room.update({
      where: { id },
      data: { deletedAt: new Date(), updatedBy: userId },
    });
  }

  // ============================================================================
  // BEDS
  // ============================================================================

  async createBed(
    organizationId: bigint,
    dto: CreateBedDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const roomId = BigInt(dto.roomId);
    const room = await this.prisma.room.findFirst({
      where: { id: roomId, organizationId, deletedAt: null },
      include: { ward: true },
    });
    if (!room) {
      throw new NotFoundException(`Room with ID ${dto.roomId} not found`);
    }

    const existing = await this.prisma.bed.findFirst({
      where: { roomId, bedNumber: dto.bedNumber, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(
        `Bed number ${dto.bedNumber} already exists in this room`,
      );
    }

    const bed = await this.prisma.$transaction(async (tx) => {
      const newBed = await tx.bed.create({
        data: {
          organizationId,
          branchId,
          roomId,
          bedNumber: dto.bedNumber,
          bedType: dto.bedType,
          status: dto.status || 'available',
          isActive: dto.isActive ?? true,
          createdBy: userId,
        },
      });

      // Update ward bed count
      await tx.ward.update({
        where: { id: room.wardId },
        data: { totalBeds: { increment: 1 } },
      });

      return newBed;
    });

    return bed;
  }

  async findAllBeds(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.bedNumber = { contains: query.search, mode: 'insensitive' };
    }

    const [total, items] = await Promise.all([
      this.prisma.bed.count({ where }),
      this.prisma.bed.findMany({
        where,
        skip,
        take,
        orderBy: { bedNumber: 'asc' },
        include: { room: { include: { ward: true } } },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async findOneBed(organizationId: bigint, id: bigint) {
    const bed = await this.prisma.bed.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { room: { include: { ward: true } } },
    });
    if (!bed) {
      throw new NotFoundException(`Bed with ID ${id} not found`);
    }
    return bed;
  }

  async updateBed(
    organizationId: bigint,
    id: bigint,
    dto: any,
    userId?: bigint,
  ) {
    const bed = await this.findOneBed(organizationId, id);

    let roomId = bed.roomId;
    if (dto.roomId) {
      const targetRoomId = BigInt(dto.roomId);
      const room = await this.prisma.room.findFirst({
        where: { id: targetRoomId, organizationId, deletedAt: null },
      });
      if (!room) {
        throw new NotFoundException(`Room with ID ${dto.roomId} not found`);
      }
      roomId = targetRoomId;
    }

    if (dto.bedNumber || dto.roomId) {
      const bedNumber = dto.bedNumber || bed.bedNumber;
      const existing = await this.prisma.bed.findFirst({
        where: { roomId, bedNumber, deletedAt: null, id: { not: id } },
      });
      if (existing) {
        throw new BadRequestException(
          `Bed number ${bedNumber} already exists in the target room`,
        );
      }
    }

    return this.prisma.bed.update({
      where: { id },
      data: {
        roomId,
        bedNumber: dto.bedNumber,
        bedType: dto.bedType,
        status: dto.status,
        isActive: dto.isActive,
        updatedBy: userId,
      },
    });
  }

  async removeBed(organizationId: bigint, id: bigint, userId?: bigint) {
    const bed = await this.findOneBed(organizationId, id);

    await this.prisma.$transaction(async (tx) => {
      await tx.bed.update({
        where: { id },
        data: { deletedAt: new Date(), updatedBy: userId },
      });

      // Decrement ward bed count
      await tx.ward.update({
        where: { id: bed.room.wardId },
        data: { totalBeds: { decrement: 1 } },
      });
    });

    return { success: true };
  }
}
