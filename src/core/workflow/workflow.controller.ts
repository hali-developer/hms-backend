import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WorkflowService } from './workflow.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { StartWorkflowDto } from './dto/start-workflow.dto';
import { TransitionWorkflowDto } from './dto/transition-workflow.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RbacGuard } from '../acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';

@ApiTags('Workflow Engine')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('workflows')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post('definitions')
  @RequirePermissions('workflow.definition.create')
  @ApiOperation({ summary: 'Create new workflow definition' })
  async createDefinition(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWorkflowDto,
  ) {
    return this.workflowService.createDefinition(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
    );
  }

  @Get('definitions')
  @RequirePermissions('workflow.definition.view')
  @ApiOperation({ summary: 'List active workflow definitions' })
  async getDefinitions(@CurrentUser() user: AuthenticatedUser) {
    return this.workflowService.getDefinitions(BigInt(user.organizationId));
  }

  @Post('start')
  @RequirePermissions('workflow.instance.create')
  @ApiOperation({ summary: 'Start workflow instance for a business record' })
  async startWorkflow(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: StartWorkflowDto,
  ) {
    return this.workflowService.startWorkflow(
      BigInt(user.organizationId),
      dto,
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get(':entityType/:entityId/state')
  @RequirePermissions('workflow.instance.view')
  @ApiOperation({
    summary: 'Get current workflow state and history for a record',
  })
  async getCurrentState(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.workflowService.getCurrentState(entityType, entityId);
  }

  @Get(':entityType/:entityId/transitions')
  @RequirePermissions('workflow.instance.view')
  @ApiOperation({ summary: 'List permissible next transitions for a record' })
  async getAvailableTransitions(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.workflowService.getAvailableTransitions(
      entityType,
      entityId,
      BigInt(user.id),
    );
  }

  @Post(':entityType/:entityId/transition')
  @RequirePermissions('workflow.instance.edit')
  @ApiOperation({ summary: 'Execute state transition on a record' })
  async transition(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Body() dto: TransitionWorkflowDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.workflowService.transition(
      entityType,
      entityId,
      dto.transitionCode,
      BigInt(user.id),
    );
  }
}
