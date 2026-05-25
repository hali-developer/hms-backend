import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { StartWorkflowDto } from './dto/start-workflow.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EVENT_WORKFLOW_TRANSITIONED } from '../../shared/constants/events.constants';
import { AclService } from '../acl/acl.service';

@Injectable()
export class WorkflowService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aclService: AclService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async createDefinition(
    organizationId: bigint,
    dto: CreateWorkflowDto,
    userId?: bigint,
  ) {
    const existing = await this.prisma.workflowDefinition.findFirst({
      where: { organizationId, code: dto.code, deletedAt: null },
    });

    if (existing) {
      throw new BadRequestException(
        `Workflow definition with code ${dto.code} already exists`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const def = await tx.workflowDefinition.create({
        data: {
          organizationId,
          name: dto.name,
          code: dto.code,
          module: dto.module,
          description: dto.description,
          initialState: dto.initialState,
          createdBy: userId,
        },
      });

      // Create states
      const stateMap = new Map<string, any>();
      for (const st of dto.states) {
        const state = await tx.workflowState.create({
          data: {
            workflowDefinitionId: def.id,
            name: st.name,
            code: st.code,
            stateType: st.stateType || 'intermediate',
          },
        });
        stateMap.set(st.code, state);
      }

      // Verify initial state exists
      if (!stateMap.has(dto.initialState)) {
        throw new BadRequestException(
          `Initial state ${dto.initialState} is not in the states list`,
        );
      }

      // Create transitions
      for (const tr of dto.transitions) {
        const fromState = stateMap.get(tr.fromStateCode);
        const toState = stateMap.get(tr.toStateCode);

        if (!fromState) {
          throw new BadRequestException(
            `Transition from state ${tr.fromStateCode} does not exist`,
          );
        }
        if (!toState) {
          throw new BadRequestException(
            `Transition to state ${tr.toStateCode} does not exist`,
          );
        }

        await tx.workflowTransition.create({
          data: {
            workflowDefinitionId: def.id,
            fromStateId: fromState.id,
            toStateId: toState.id,
            name: tr.name,
            code: tr.code,
            requiredPermission: tr.requiredPermission,
            autoTransition: tr.autoTransition || false,
          },
        });
      }

      return tx.workflowDefinition.findUnique({
        where: { id: def.id },
        include: {
          states: true,
          transitions: true,
        },
      });
    });
  }

  async getDefinitions(organizationId: bigint) {
    return this.prisma.workflowDefinition.findMany({
      where: { organizationId, deletedAt: null, isActive: true },
      include: { states: true, transitions: true },
    });
  }

  async startWorkflow(
    organizationId: bigint,
    dto: StartWorkflowDto,
    branchId?: bigint,
  ) {
    const def = await this.prisma.workflowDefinition.findFirst({
      where: {
        organizationId,
        code: dto.workflowCode,
        deletedAt: null,
        isActive: true,
      },
    });

    if (!def) {
      throw new NotFoundException(
        `Workflow definition with code ${dto.workflowCode} not found`,
      );
    }

    // Check if instance already exists
    const existing = await this.prisma.workflowInstance.findUnique({
      where: {
        entityType_entityId: {
          entityType: dto.entityType,
          entityId: dto.entityId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Workflow instance for ${dto.entityType}:${dto.entityId} already exists`,
      );
    }

    return this.prisma.workflowInstance.create({
      data: {
        organizationId,
        branchId,
        workflowDefinitionId: def.id,
        entityType: dto.entityType,
        entityId: dto.entityId,
        currentState: def.initialState,
        history: [
          {
            fromState: null,
            toState: def.initialState,
            transitionCode: 'SYSTEM_START',
            timestamp: new Date().toISOString(),
          },
        ],
      },
    });
  }

  async getCurrentState(entityType: string, entityId: string) {
    const instance = await this.prisma.workflowInstance.findUnique({
      where: { entityType_entityId: { entityType, entityId } },
    });

    if (!instance) {
      throw new NotFoundException(
        `Workflow instance for ${entityType}:${entityId} not found`,
      );
    }

    return instance;
  }

  async getAvailableTransitions(
    entityType: string,
    entityId: string,
    userId: bigint,
  ) {
    const instance = await this.getCurrentState(entityType, entityId);

    const transitions = await this.prisma.workflowTransition.findMany({
      where: {
        workflowDefinitionId: instance.workflowDefinitionId,
        fromState: {
          code: instance.currentState,
        },
      },
      include: {
        toState: true,
      },
    });

    // Filter by user permissions
    const userPerms = await this.aclService.getUserPermissions(userId);
    const superAdmin = await this.prisma.userRole.findFirst({
      where: { userId, role: { code: { in: ['admin', 'super_admin'] } } },
    });

    return transitions.filter((tr) => {
      if (superAdmin) return true;
      if (!tr.requiredPermission) return true;
      return userPerms.includes(tr.requiredPermission);
    });
  }

  async transition(
    entityType: string,
    entityId: string,
    transitionCode: string,
    userId: bigint,
  ) {
    const instance = await this.getCurrentState(entityType, entityId);

    // Find transition definition
    const transition = await this.prisma.workflowTransition.findFirst({
      where: {
        workflowDefinitionId: instance.workflowDefinitionId,
        code: transitionCode,
        fromState: {
          code: instance.currentState,
        },
      },
      include: {
        fromState: true,
        toState: true,
      },
    });

    if (!transition) {
      throw new BadRequestException(
        `Transition ${transitionCode} is invalid from current state ${instance.currentState}`,
      );
    }

    // Verify required permissions
    if (transition.requiredPermission) {
      const userPerms = await this.aclService.getUserPermissions(userId);
      const isSuper = await this.prisma.userRole.findFirst({
        where: { userId, role: { code: { in: ['admin', 'super_admin'] } } },
      });

      if (!isSuper && !userPerms.includes(transition.requiredPermission)) {
        throw new ForbiddenException(
          `Action requires the permission: ${transition.requiredPermission}`,
        );
      }
    }

    const nextState = transition.toState.code;
    const history = (instance.history as any[]) || [];
    const step = {
      fromState: instance.currentState,
      toState: nextState,
      transitionCode,
      triggeredBy: userId.toString(),
      timestamp: new Date().toISOString(),
    };
    history.push(step);

    const updatedInstance = await this.prisma.workflowInstance.update({
      where: { id: instance.id },
      data: {
        currentState: nextState,
        history,
      },
    });

    this.eventEmitter.emit(EVENT_WORKFLOW_TRANSITIONED, {
      instanceId: updatedInstance.id,
      entityType,
      entityId,
      transition: transitionCode,
      fromState: transition.fromState.code,
      toState: nextState,
    });

    return updatedInstance;
  }
}
