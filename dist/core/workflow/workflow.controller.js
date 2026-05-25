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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const workflow_service_1 = require("./workflow.service");
const create_workflow_dto_1 = require("./dto/create-workflow.dto");
const start_workflow_dto_1 = require("./dto/start-workflow.dto");
const transition_workflow_dto_1 = require("./dto/transition-workflow.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
let WorkflowController = class WorkflowController {
    workflowService;
    constructor(workflowService) {
        this.workflowService = workflowService;
    }
    async createDefinition(user, dto) {
        return this.workflowService.createDefinition(BigInt(user.organizationId), dto, BigInt(user.id));
    }
    async getDefinitions(user) {
        return this.workflowService.getDefinitions(BigInt(user.organizationId));
    }
    async startWorkflow(user, dto) {
        return this.workflowService.startWorkflow(BigInt(user.organizationId), dto, user.branchId ? BigInt(user.branchId) : undefined);
    }
    async getCurrentState(entityType, entityId) {
        return this.workflowService.getCurrentState(entityType, entityId);
    }
    async getAvailableTransitions(entityType, entityId, user) {
        return this.workflowService.getAvailableTransitions(entityType, entityId, BigInt(user.id));
    }
    async transition(entityType, entityId, dto, user) {
        return this.workflowService.transition(entityType, entityId, dto.transitionCode, BigInt(user.id));
    }
};
exports.WorkflowController = WorkflowController;
__decorate([
    (0, common_1.Post)('definitions'),
    (0, permissions_decorator_1.RequirePermissions)('workflow.definition.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new workflow definition' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_workflow_dto_1.CreateWorkflowDto]),
    __metadata("design:returntype", Promise)
], WorkflowController.prototype, "createDefinition", null);
__decorate([
    (0, common_1.Get)('definitions'),
    (0, permissions_decorator_1.RequirePermissions)('workflow.definition.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List active workflow definitions' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser]),
    __metadata("design:returntype", Promise)
], WorkflowController.prototype, "getDefinitions", null);
__decorate([
    (0, common_1.Post)('start'),
    (0, permissions_decorator_1.RequirePermissions)('workflow.instance.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Start workflow instance for a business record' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        start_workflow_dto_1.StartWorkflowDto]),
    __metadata("design:returntype", Promise)
], WorkflowController.prototype, "startWorkflow", null);
__decorate([
    (0, common_1.Get)(':entityType/:entityId/state'),
    (0, permissions_decorator_1.RequirePermissions)('workflow.instance.view'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get current workflow state and history for a record',
    }),
    __param(0, (0, common_1.Param)('entityType')),
    __param(1, (0, common_1.Param)('entityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WorkflowController.prototype, "getCurrentState", null);
__decorate([
    (0, common_1.Get)(':entityType/:entityId/transitions'),
    (0, permissions_decorator_1.RequirePermissions)('workflow.instance.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List permissible next transitions for a record' }),
    __param(0, (0, common_1.Param)('entityType')),
    __param(1, (0, common_1.Param)('entityId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, authenticated_request_interface_1.AuthenticatedUser]),
    __metadata("design:returntype", Promise)
], WorkflowController.prototype, "getAvailableTransitions", null);
__decorate([
    (0, common_1.Post)(':entityType/:entityId/transition'),
    (0, permissions_decorator_1.RequirePermissions)('workflow.instance.edit'),
    (0, swagger_1.ApiOperation)({ summary: 'Execute state transition on a record' }),
    __param(0, (0, common_1.Param)('entityType')),
    __param(1, (0, common_1.Param)('entityId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, transition_workflow_dto_1.TransitionWorkflowDto,
        authenticated_request_interface_1.AuthenticatedUser]),
    __metadata("design:returntype", Promise)
], WorkflowController.prototype, "transition", null);
exports.WorkflowController = WorkflowController = __decorate([
    (0, swagger_1.ApiTags)('Workflow Engine'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('workflows'),
    __metadata("design:paramtypes", [workflow_service_1.WorkflowService])
], WorkflowController);
//# sourceMappingURL=workflow.controller.js.map