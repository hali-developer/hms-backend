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
exports.LaboratoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const laboratory_service_1 = require("./laboratory.service");
const create_lab_test_dto_1 = require("./dto/create-lab-test.dto");
const create_lab_order_dto_1 = require("./dto/create-lab-order.dto");
const record_lab_result_dto_1 = require("./dto/record-lab-result.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let LaboratoryController = class LaboratoryController {
    laboratoryService;
    constructor(laboratoryService) {
        this.laboratoryService = laboratoryService;
    }
    async createCategory(user, dto) {
        return this.laboratoryService.createCategory(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllCategories(user, query) {
        return this.laboratoryService.findAllCategories(BigInt(user.organizationId), query);
    }
    async createLabTest(user, dto) {
        return this.laboratoryService.createLabTest(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllLabTests(user, query) {
        return this.laboratoryService.findAllLabTests(BigInt(user.organizationId), query);
    }
    async createLabOrder(user, dto) {
        return this.laboratoryService.createLabOrder(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllLabOrders(user, query) {
        return this.laboratoryService.findAllLabOrders(BigInt(user.organizationId), query);
    }
    async findOneLabOrder(user, id) {
        return this.laboratoryService.findOneLabOrder(BigInt(user.organizationId), BigInt(id));
    }
    async collectSample(user, id, sampleType) {
        return this.laboratoryService.collectSample(BigInt(user.organizationId), BigInt(id), sampleType, BigInt(user.id));
    }
    async recordResults(user, itemId, dto) {
        return this.laboratoryService.recordResults(BigInt(user.organizationId), BigInt(itemId), dto, BigInt(user.id));
    }
};
exports.LaboratoryController = LaboratoryController;
__decorate([
    (0, common_1.Post)('categories'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a lab test category' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_lab_test_dto_1.CreateLabCategoryDto]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Get)('categories'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of categories (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "findAllCategories", null);
__decorate([
    (0, common_1.Post)('tests'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Add a new lab test catalog definition' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_lab_test_dto_1.CreateLabTestDto]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "createLabTest", null);
__decorate([
    (0, common_1.Get)('tests'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of catalog tests (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "findAllLabTests", null);
__decorate([
    (0, common_1.Post)('orders'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Place a new lab investigation order' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_lab_order_dto_1.CreateLabOrderDto]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "createLabOrder", null);
__decorate([
    (0, common_1.Get)('orders'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get lab orders list (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "findAllLabOrders", null);
__decorate([
    (0, common_1.Get)('orders/:id'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get order details, samples, and results' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "findOneLabOrder", null);
__decorate([
    (0, common_1.Post)('orders/:id/collect-sample'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Record specimen collection for an order' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)('sampleType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, String]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "collectSample", null);
__decorate([
    (0, common_1.Post)('items/:itemId/results'),
    (0, permissions_decorator_1.RequirePermissions)('laboratory.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Log raw parameters readings for a test' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('itemId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, record_lab_result_dto_1.RecordLabResultDto]),
    __metadata("design:returntype", Promise)
], LaboratoryController.prototype, "recordResults", null);
exports.LaboratoryController = LaboratoryController = __decorate([
    (0, swagger_1.ApiTags)('Laboratory Information System (LIS)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('laboratory'),
    __metadata("design:paramtypes", [laboratory_service_1.LaboratoryService])
], LaboratoryController);
//# sourceMappingURL=laboratory.controller.js.map