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
exports.CrmController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const crm_service_1 = require("./crm.service");
const create_contact_dto_1 = require("./dto/create-contact.dto");
const create_ticket_dto_1 = require("./dto/create-ticket.dto");
const issue_queue_dto_1 = require("./dto/issue-queue.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let CrmController = class CrmController {
    crmService;
    constructor(crmService) {
        this.crmService = crmService;
    }
    async createContact(user, dto) {
        return this.crmService.createContact(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllContacts(user, query) {
        return this.crmService.findAllContacts(BigInt(user.organizationId), query);
    }
    async addActivity(user, contactId, dto) {
        return this.crmService.addActivity(BigInt(user.organizationId), BigInt(contactId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async createTicket(user, dto) {
        return this.crmService.createTicket(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllTickets(user, query) {
        return this.crmService.findAllTickets(BigInt(user.organizationId), query);
    }
    async addComment(user, ticketId, dto) {
        return this.crmService.addComment(BigInt(user.organizationId), BigInt(ticketId), dto, BigInt(user.id));
    }
    async resolveTicket(user, ticketId) {
        return this.crmService.resolveTicket(BigInt(user.organizationId), BigInt(ticketId), BigInt(user.id));
    }
    async issueQueueTicket(user, dto) {
        return this.crmService.issueQueueTicket(BigInt(user.organizationId), dto, user.branchId ? BigInt(user.branchId) : undefined);
    }
    async callNextTicket(user, queueName, dto) {
        return this.crmService.callNextTicket(BigInt(user.organizationId), queueName, dto);
    }
    async completeServing(user, ticketId) {
        return this.crmService.completeServing(BigInt(user.organizationId), BigInt(ticketId));
    }
    async getQueueStatus(user, queueName) {
        return this.crmService.getQueueStatus(BigInt(user.organizationId), queueName);
    }
};
exports.CrmController = CrmController;
__decorate([
    (0, common_1.Post)('contacts'),
    (0, permissions_decorator_1.RequirePermissions)('crm.contact.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Register a CRM contact lead' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_contact_dto_1.CreateContactDto]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "createContact", null);
__decorate([
    (0, common_1.Get)('contacts'),
    (0, permissions_decorator_1.RequirePermissions)('crm.contact.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List CRM contact leads' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "findAllContacts", null);
__decorate([
    (0, common_1.Post)('contacts/:id/activities'),
    (0, permissions_decorator_1.RequirePermissions)('crm.contact.update'),
    (0, swagger_1.ApiOperation)({
        summary: 'Log a CRM activity interaction (call, meeting, note)',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, create_contact_dto_1.RecordActivityDto]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "addActivity", null);
__decorate([
    (0, common_1.Post)('tickets'),
    (0, permissions_decorator_1.RequirePermissions)('crm.ticket.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Open a support/discrepancy ticket' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_ticket_dto_1.CreateTicketDto]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "createTicket", null);
__decorate([
    (0, common_1.Get)('tickets'),
    (0, permissions_decorator_1.RequirePermissions)('crm.ticket.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of support tickets' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "findAllTickets", null);
__decorate([
    (0, common_1.Post)('tickets/:id/comments'),
    (0, permissions_decorator_1.RequirePermissions)('crm.ticket.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Post a comment on a ticket' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, create_ticket_dto_1.AddCommentDto]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "addComment", null);
__decorate([
    (0, common_1.Put)('tickets/:id/resolve'),
    (0, permissions_decorator_1.RequirePermissions)('crm.ticket.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Mark ticket status as resolved' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "resolveTicket", null);
__decorate([
    (0, common_1.Post)('queue/issue'),
    (0, permissions_decorator_1.RequirePermissions)('crm.queue.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Issue a sequential queue number/token' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        issue_queue_dto_1.IssueQueueDto]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "issueQueueTicket", null);
__decorate([
    (0, common_1.Post)('queue/:queueName/call'),
    (0, permissions_decorator_1.RequirePermissions)('crm.queue.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Call next waiting ticket in the queue' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('queueName')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, issue_queue_dto_1.CallQueueDto]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "callNextTicket", null);
__decorate([
    (0, common_1.Post)('queue/:id/complete'),
    (0, permissions_decorator_1.RequirePermissions)('crm.queue.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Complete serving the current queue ticket' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "completeServing", null);
__decorate([
    (0, common_1.Get)('queue/:queueName/status'),
    (0, permissions_decorator_1.RequirePermissions)('crm.queue.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get queue dashboard status' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('queueName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], CrmController.prototype, "getQueueStatus", null);
exports.CrmController = CrmController = __decorate([
    (0, swagger_1.ApiTags)('Patient CRM, Support Helpdesk & Front-Desk Queue'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('crm'),
    __metadata("design:paramtypes", [crm_service_1.CrmService])
], CrmController);
//# sourceMappingURL=crm.controller.js.map