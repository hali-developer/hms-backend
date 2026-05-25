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
exports.ServicesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const services_service_1 = require("./services.service");
const create_service_category_dto_1 = require("./dto/create-service-category.dto");
const create_service_dto_1 = require("./dto/create-service.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let ServicesController = class ServicesController {
    servicesService;
    constructor(servicesService) {
        this.servicesService = servicesService;
    }
    async createCategory(user, dto) {
        return this.servicesService.createCategory(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllCategories(user, query) {
        return this.servicesService.findAllCategories(BigInt(user.organizationId), query);
    }
    async findOneCategory(user, id) {
        return this.servicesService.findOneCategory(BigInt(user.organizationId), BigInt(id));
    }
    async updateCategory(user, id, dto) {
        return this.servicesService.updateCategory(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async removeCategory(user, id) {
        return this.servicesService.removeCategory(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
    async createService(user, dto) {
        return this.servicesService.createService(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllServices(user, query) {
        return this.servicesService.findAllServices(BigInt(user.organizationId), query);
    }
    async findOneService(user, id) {
        return this.servicesService.findOneService(BigInt(user.organizationId), BigInt(id));
    }
    async updateService(user, id, dto) {
        return this.servicesService.updateService(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async removeService(user, id) {
        return this.servicesService.removeService(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
};
exports.ServicesController = ServicesController;
__decorate([
    (0, common_1.Post)('categories'),
    (0, permissions_decorator_1.RequirePermissions)('services.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new service category' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_service_category_dto_1.CreateServiceCategoryDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Get)('categories'),
    (0, permissions_decorator_1.RequirePermissions)('services.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of service categories (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "findAllCategories", null);
__decorate([
    (0, common_1.Get)('categories/:id'),
    (0, permissions_decorator_1.RequirePermissions)('services.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get category details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "findOneCategory", null);
__decorate([
    (0, common_1.Put)('categories/:id'),
    (0, permissions_decorator_1.RequirePermissions)('services.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update service category details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, Object]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('categories/:id'),
    (0, permissions_decorator_1.RequirePermissions)('services.delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Soft delete a service category' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "removeCategory", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)('services.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new medical service/pricing item' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_service_dto_1.CreateServiceDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "createService", null);
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)('services.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of services (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "findAllServices", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('services.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get service details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "findOneService", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('services.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update service details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, Object]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "updateService", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permissions_decorator_1.RequirePermissions)('services.delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Soft delete service item' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], ServicesController.prototype, "removeService", null);
exports.ServicesController = ServicesController = __decorate([
    (0, swagger_1.ApiTags)('Services & Pricing Catalog'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('services'),
    __metadata("design:paramtypes", [services_service_1.ServicesService])
], ServicesController);
//# sourceMappingURL=services.controller.js.map