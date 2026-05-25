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
import { FacilityService } from './facility.service';
import { CreateWardDto } from './dto/create-ward.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { CreateBedDto } from './dto/create-bed.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Facility & Wards Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('facility')
export class FacilityController {
  constructor(private readonly facilityService: FacilityService) {}

  // ============================================================================
  // WARDS ENDPOINTS
  // ============================================================================

  @Post('wards')
  @RequirePermissions('facility.create')
  @ApiOperation({ summary: 'Create new hospital ward' })
  async createWard(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWardDto,
  ) {
    return this.facilityService.createWard(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('wards')
  @RequirePermissions('facility.view')
  @ApiOperation({ summary: 'Get list of wards (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllWards(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.facilityService.findAllWards(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get('wards/:id')
  @RequirePermissions('facility.view')
  @ApiOperation({ summary: 'Get ward details by ID' })
  async findOneWard(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.facilityService.findOneWard(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('wards/:id')
  @RequirePermissions('facility.update')
  @ApiOperation({ summary: 'Update ward details' })
  async updateWard(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.facilityService.updateWard(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  @Delete('wards/:id')
  @RequirePermissions('facility.delete')
  @ApiOperation({ summary: 'Soft delete a ward' })
  async removeWard(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.facilityService.removeWard(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }

  // ============================================================================
  // ROOMS ENDPOINTS
  // ============================================================================

  @Post('rooms')
  @RequirePermissions('facility.create')
  @ApiOperation({ summary: 'Create a room within a ward' })
  async createRoom(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateRoomDto,
  ) {
    return this.facilityService.createRoom(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('rooms')
  @RequirePermissions('facility.view')
  @ApiOperation({ summary: 'Get list of rooms (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllRooms(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.facilityService.findAllRooms(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get('rooms/:id')
  @RequirePermissions('facility.view')
  @ApiOperation({ summary: 'Get room details by ID' })
  async findOneRoom(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.facilityService.findOneRoom(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('rooms/:id')
  @RequirePermissions('facility.update')
  @ApiOperation({ summary: 'Update room details' })
  async updateRoom(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.facilityService.updateRoom(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  @Delete('rooms/:id')
  @RequirePermissions('facility.delete')
  @ApiOperation({ summary: 'Soft delete a room' })
  async removeRoom(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.facilityService.removeRoom(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }

  // ============================================================================
  // BEDS ENDPOINTS
  // ============================================================================

  @Post('beds')
  @RequirePermissions('facility.create')
  @ApiOperation({ summary: 'Create a bed inside a room' })
  async createBed(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateBedDto,
  ) {
    return this.facilityService.createBed(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('beds')
  @RequirePermissions('facility.view')
  @ApiOperation({ summary: 'Get list of beds (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllBeds(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.facilityService.findAllBeds(BigInt(user.organizationId), query);
  }

  @Get('beds/:id')
  @RequirePermissions('facility.view')
  @ApiOperation({ summary: 'Get bed details by ID' })
  async findOneBed(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.facilityService.findOneBed(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('beds/:id')
  @RequirePermissions('facility.update')
  @ApiOperation({ summary: 'Update bed details' })
  async updateBed(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.facilityService.updateBed(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  @Delete('beds/:id')
  @RequirePermissions('facility.delete')
  @ApiOperation({ summary: 'Soft delete a bed' })
  async removeBed(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.facilityService.removeBed(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }
}
