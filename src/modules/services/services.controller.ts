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
import { ServicesService } from './services.service';
import { CreateServiceCategoryDto } from './dto/create-service-category.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Services & Pricing Catalog')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  // ============================================================================
  // SERVICE CATEGORIES ENDPOINTS
  // ============================================================================

  @Post('categories')
  @RequirePermissions('services.create')
  @ApiOperation({ summary: 'Create new service category' })
  async createCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateServiceCategoryDto,
  ) {
    return this.servicesService.createCategory(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('categories')
  @RequirePermissions('services.view')
  @ApiOperation({ summary: 'Get list of service categories (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllCategories(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.servicesService.findAllCategories(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get('categories/:id')
  @RequirePermissions('services.view')
  @ApiOperation({ summary: 'Get category details by ID' })
  async findOneCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.servicesService.findOneCategory(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('categories/:id')
  @RequirePermissions('services.update')
  @ApiOperation({ summary: 'Update service category details' })
  async updateCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.servicesService.updateCategory(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  @Delete('categories/:id')
  @RequirePermissions('services.delete')
  @ApiOperation({ summary: 'Soft delete a service category' })
  async removeCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.servicesService.removeCategory(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }

  // ============================================================================
  // SERVICES ENDPOINTS
  // ============================================================================

  @Post()
  @RequirePermissions('services.create')
  @ApiOperation({ summary: 'Create new medical service/pricing item' })
  async createService(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateServiceDto,
  ) {
    return this.servicesService.createService(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get()
  @RequirePermissions('services.view')
  @ApiOperation({ summary: 'Get list of services (paginated)' })
  @ApiPaginatedResponse(Object)
  async findAllServices(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.servicesService.findAllServices(
      BigInt(user.organizationId),
      query,
    );
  }

  @Get(':id')
  @RequirePermissions('services.view')
  @ApiOperation({ summary: 'Get service details by ID' })
  async findOneService(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.servicesService.findOneService(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put(':id')
  @RequirePermissions('services.update')
  @ApiOperation({ summary: 'Update service details' })
  async updateService(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.servicesService.updateService(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  @Delete(':id')
  @RequirePermissions('services.delete')
  @ApiOperation({ summary: 'Soft delete service item' })
  async removeService(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.servicesService.removeService(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }
}
