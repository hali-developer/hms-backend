import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { StartWorkflowDto } from './dto/start-workflow.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AclService } from '../acl/acl.service';
export declare class WorkflowService {
    private readonly prisma;
    private readonly aclService;
    private readonly eventEmitter;
    constructor(prisma: PrismaService, aclService: AclService, eventEmitter: EventEmitter2);
    createDefinition(organizationId: bigint, dto: CreateWorkflowDto, userId?: bigint): Promise<({
        states: {
            id: bigint;
            uuid: string;
            workflowDefinitionId: bigint;
            name: string;
            code: string;
            stateType: string;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        }[];
        transitions: {
            id: bigint;
            uuid: string;
            workflowDefinitionId: bigint;
            fromStateId: bigint;
            toStateId: bigint;
            name: string;
            code: string;
            requiredPermission: string | null;
            autoTransition: boolean;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        }[];
    } & {
        id: bigint;
        uuid: string;
        organizationId: bigint;
        name: string;
        code: string;
        module: string;
        description: string | null;
        initialState: string;
        isActive: boolean;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
        branchId: bigint | null;
    }) | null>;
    getDefinitions(organizationId: bigint): Promise<({
        states: {
            id: bigint;
            uuid: string;
            workflowDefinitionId: bigint;
            name: string;
            code: string;
            stateType: string;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        }[];
        transitions: {
            id: bigint;
            uuid: string;
            workflowDefinitionId: bigint;
            fromStateId: bigint;
            toStateId: bigint;
            name: string;
            code: string;
            requiredPermission: string | null;
            autoTransition: boolean;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        }[];
    } & {
        id: bigint;
        uuid: string;
        organizationId: bigint;
        name: string;
        code: string;
        module: string;
        description: string | null;
        initialState: string;
        isActive: boolean;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
        branchId: bigint | null;
    })[]>;
    startWorkflow(organizationId: bigint, dto: StartWorkflowDto, branchId?: bigint): Promise<{
        id: bigint;
        uuid: string;
        workflowDefinitionId: bigint;
        entityType: string;
        entityId: string;
        currentState: string;
        history: import(".prisma/client").Prisma.JsonValue | null;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        organizationId: bigint;
        branchId: bigint | null;
    }>;
    getCurrentState(entityType: string, entityId: string): Promise<{
        id: bigint;
        uuid: string;
        workflowDefinitionId: bigint;
        entityType: string;
        entityId: string;
        currentState: string;
        history: import(".prisma/client").Prisma.JsonValue | null;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        organizationId: bigint;
        branchId: bigint | null;
    }>;
    getAvailableTransitions(entityType: string, entityId: string, userId: bigint): Promise<({
        toState: {
            id: bigint;
            uuid: string;
            workflowDefinitionId: bigint;
            name: string;
            code: string;
            stateType: string;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        };
    } & {
        id: bigint;
        uuid: string;
        workflowDefinitionId: bigint;
        fromStateId: bigint;
        toStateId: bigint;
        name: string;
        code: string;
        requiredPermission: string | null;
        autoTransition: boolean;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
    })[]>;
    transition(entityType: string, entityId: string, transitionCode: string, userId: bigint): Promise<{
        id: bigint;
        uuid: string;
        workflowDefinitionId: bigint;
        entityType: string;
        entityId: string;
        currentState: string;
        history: import(".prisma/client").Prisma.JsonValue | null;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        organizationId: bigint;
        branchId: bigint | null;
    }>;
}
