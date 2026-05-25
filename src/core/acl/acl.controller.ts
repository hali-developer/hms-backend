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
import { AclService } from './acl.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RbacGuard } from './guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Access Control')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('acl')
export class AclController {
  constructor(private readonly aclService: AclService) {}

  @Post('roles')
  @RequirePermissions('acl.role.create')
  @ApiOperation({ summary: 'Create new role' })
  async createRole(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateRoleDto,
  ) {
    return this.aclService.createRole(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
    );
  }

  @Get('roles')
  @RequirePermissions('acl.role.view')
  @ApiOperation({ summary: 'List roles (paginated)' })
  @ApiPaginatedResponse(Object)
  async getRoles(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.aclService.getRoles(BigInt(user.organizationId), query);
  }

  @Get('roles/:id')
  @RequirePermissions('acl.role.view')
  @ApiOperation({ summary: 'Get role details' })
  async getRole(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.aclService.getRole(BigInt(user.organizationId), BigInt(id));
  }

  @Put('roles/:id')
  @RequirePermissions('acl.role.edit')
  @ApiOperation({ summary: 'Update role' })
  async updateRole(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CreateRoleDto,
  ) {
    return this.aclService.updateRole(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }

  @Post('permissions')
  @RequirePermissions('acl.permission.create')
  @ApiOperation({ summary: 'Create global permission' })
  async createPermission(@Body() dto: CreatePermissionDto) {
    return this.aclService.createPermission(dto);
  }

  @Get('permissions')
  @RequirePermissions('acl.permission.view')
  @ApiOperation({ summary: 'List permissions (paginated)' })
  @ApiPaginatedResponse(Object)
  async getPermissions(@Query() query: PaginationDto) {
    return this.aclService.getPermissions(query);
  }

  @Post('roles/:id/permissions')
  @RequirePermissions('acl.role.edit')
  @ApiOperation({ summary: 'Assign permissions to role' })
  async assignPermissions(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: AssignPermissionsDto,
  ) {
    return this.aclService.assignPermissionsToRole(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
    );
  }

  @Post('users/:userId/roles')
  @RequirePermissions('acl.user.roles.edit')
  @ApiOperation({ summary: 'Assign role to user' })
  async assignRole(
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId') userId: string,
    @Body() dto: AssignRoleDto,
  ) {
    return this.aclService.assignRoleToUser(
      BigInt(user.organizationId),
      BigInt(userId),
      dto,
    );
  }

  @Get('users/:userId/roles')
  @RequirePermissions('acl.user.roles.view')
  @ApiOperation({ summary: 'Get user assigned roles' })
  async getUserRoles(
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId') userId: string,
  ) {
    return this.aclService.getUserRoles(
      BigInt(user.organizationId),
      BigInt(userId),
    );
  }
}
