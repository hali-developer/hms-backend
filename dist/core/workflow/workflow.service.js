"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const event_emitter_1 = require("@nestjs/event-emitter");
const events_constants_1 = require("../../shared/constants/events.constants");
const acl_service_1 = require("../acl/acl.service");
let WorkflowService = class WorkflowService {
    prisma;
    aclService;
    eventEmitter;
    constructor(prisma, aclService, eventEmitter) {
        this.prisma = prisma;
        this.aclService = aclService;
        this.eventEmitter = eventEmitter;
    }
    async createDefinition(organizationId, dto, userId) {
        const existing = await this.prisma.workflowDefinition.findFirst({
            where: { organizationId, code: dto.code, deletedAt: null },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Workflow definition with code ${dto.code} already exists`);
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
            const stateMap = new Map();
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
            if (!stateMap.has(dto.initialState)) {
                throw new common_1.BadRequestException(`Initial state ${dto.initialState} is not in the states list`);
            }
            for (const tr of dto.transitions) {
                const fromState = stateMap.get(tr.fromStateCode);
                const toState = stateMap.get(tr.toStateCode);
                if (!fromState) {
                    throw new common_1.BadRequestException(`Transition from state ${tr.fromStateCode} does not exist`);
                }
                if (!toState) {
                    throw new common_1.BadRequestException(`Transition to state ${tr.toStateCode} does not exist`);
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
    async getDefinitions(organizationId) {
        return this.prisma.workflowDefinition.findMany({
            where: { organizationId, deletedAt: null, isActive: true },
            include: { states: true, transitions: true },
        });
    }
    async startWorkflow(organizationId, dto, branchId) {
        const def = await this.prisma.workflowDefinition.findFirst({
            where: {
                organizationId,
                code: dto.workflowCode,
                deletedAt: null,
                isActive: true,
            },
        });
        if (!def) {
            throw new common_1.NotFoundException(`Workflow definition with code ${dto.workflowCode} not found`);
        }
        const existing = await this.prisma.workflowInstance.findUnique({
            where: {
                entityType_entityId: {
                    entityType: dto.entityType,
                    entityId: dto.entityId,
                },
            },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Workflow instance for ${dto.entityType}:${dto.entityId} already exists`);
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
    async getCurrentState(entityType, entityId) {
        const instance = await this.prisma.workflowInstance.findUnique({
            where: { entityType_entityId: { entityType, entityId } },
        });
        if (!instance) {
            throw new common_1.NotFoundException(`Workflow instance for ${entityType}:${entityId} not found`);
        }
        return instance;
    }
    async getAvailableTransitions(entityType, entityId, userId) {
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
        const userPerms = await this.aclService.getUserPermissions(userId);
        const superAdmin = await this.prisma.userRole.findFirst({
            where: { userId, role: { code: { in: ['admin', 'super_admin'] } } },
        });
        return transitions.filter((tr) => {
            if (superAdmin)
                return true;
            if (!tr.requiredPermission)
                return true;
            return userPerms.includes(tr.requiredPermission);
        });
    }
    async transition(entityType, entityId, transitionCode, userId) {
        const instance = await this.getCurrentState(entityType, entityId);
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
            throw new common_1.BadRequestException(`Transition ${transitionCode} is invalid from current state ${instance.currentState}`);
        }
        if (transition.requiredPermission) {
            const userPerms = await this.aclService.getUserPermissions(userId);
            const isSuper = await this.prisma.userRole.findFirst({
                where: { userId, role: { code: { in: ['admin', 'super_admin'] } } },
            });
            if (!isSuper && !userPerms.includes(transition.requiredPermission)) {
                throw new common_1.ForbiddenException(`Action requires the permission: ${transition.requiredPermission}`);
            }
        }
        const nextState = transition.toState.code;
        const history = instance.history || [];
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
        this.eventEmitter.emit(events_constants_1.EVENT_WORKFLOW_TRANSITIONED, {
            instanceId: updatedInstance.id,
            entityType,
            entityId,
            transition: transitionCode,
            fromState: transition.fromState.code,
            toState: nextState,
        });
        return updatedInstance;
    }
};
exports.WorkflowService = WorkflowService;
exports.WorkflowService = WorkflowService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        acl_service_1.AclService,
        event_emitter_1.EventEmitter2])
], WorkflowService);
//# sourceMappingURL=workflow.service.js.map