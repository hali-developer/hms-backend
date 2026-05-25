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
import { OtService } from './ot.service';
import { CreateSurgeryDto, UpdateSurgeryDto } from './dto/create-surgery.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Operation Theater (OT) Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('ot')
export class OtController {
  constructor(private readonly otService: OtService) {}

  @Post('surgeries')
  @RequirePermissions('ot.surgery.create')
  @ApiOperation({ summary: 'Schedule a new surgery' })
  async scheduleSurgery(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateSurgeryDto,
  ) {
    return this.otService.scheduleSurgery(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('surgeries')
  @RequirePermissions('ot.surgery.view')
  @ApiOperation({ summary: 'Get list of scheduled or completed surgeries' })
  @ApiPaginatedResponse(Object)
  async findAllSurgeries(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.otService.findAllSurgeries(BigInt(user.organizationId), query);
  }

  @Get('surgeries/:id')
  @RequirePermissions('ot.surgery.view')
  @ApiOperation({ summary: 'Get surgery detail' })
  async findOneSurgery(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.otService.findOneSurgery(
      BigInt(user.organizationId),
      BigInt(id),
    );
  }

  @Put('surgeries/:id')
  @RequirePermissions('ot.surgery.update')
  @ApiOperation({ summary: 'Update surgery logs, times, notes, status' })
  async updateSurgery(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateSurgeryDto,
  ) {
    return this.otService.updateSurgery(
      BigInt(user.organizationId),
      BigInt(id),
      dto,
      BigInt(user.id),
    );
  }
}
