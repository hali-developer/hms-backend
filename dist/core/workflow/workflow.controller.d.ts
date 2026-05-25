import { WorkflowService } from './workflow.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { StartWorkflowDto } from './dto/start-workflow.dto';
import { TransitionWorkflowDto } from './dto/transition-workflow.dto';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
export declare class WorkflowController {
    private readonly workflowService;
    constructor(workflowService: WorkflowService);
    createDefinition(user: AuthenticatedUser, dto: CreateWorkflowDto): Promise<({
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
    getDefinitions(user: AuthenticatedUser): Promise<({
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
    startWorkflow(user: AuthenticatedUser, dto: StartWorkflowDto): Promise<{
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
    getAvailableTransitions(entityType: string, entityId: string, user: AuthenticatedUser): Promise<({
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
    transition(entityType: string, entityId: string, dto: TransitionWorkflowDto, user: AuthenticatedUser): Promise<{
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
