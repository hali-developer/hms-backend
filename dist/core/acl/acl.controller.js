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
exports.AclController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const acl_service_1 = require("./acl.service");
const create_role_dto_1 = require("./dto/create-role.dto");
const create_permission_dto_1 = require("./dto/create-permission.dto");
const assign_permissions_dto_1 = require("./dto/assign-permissions.dto");
const assign_role_dto_1 = require("./dto/assign-role.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("./guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let AclController = class AclController {
    aclService;
    constructor(aclService) {
        this.aclService = aclService;
    }
    async createRole(user, dto) {
        return this.aclService.createRole(BigInt(user.organizationId), dto, BigInt(user.id));
    }
    async getRoles(user, query) {
        return this.aclService.getRoles(BigInt(user.organizationId), query);
    }
    async getRole(user, id) {
        return this.aclService.getRole(BigInt(user.organizationId), BigInt(id));
    }
    async updateRole(user, id, dto) {
        return this.aclService.updateRole(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async createPermission(dto) {
        return this.aclService.createPermission(dto);
    }
    async getPermissions(query) {
        return this.aclService.getPermissions(query);
    }
    async assignPermissions(user, id, dto) {
        return this.aclService.assignPermissionsToRole(BigInt(user.organizationId), BigInt(id), dto);
    }
    async assignRole(user, userId, dto) {
        return this.aclService.assignRoleToUser(BigInt(user.organizationId), BigInt(userId), dto);
    }
    async getUserRoles(user, userId) {
        return this.aclService.getUserRoles(BigInt(user.organizationId), BigInt(userId));
    }
};
exports.AclController = AclController;
__decorate([
    (0, common_1.Post)('roles'),
    (0, permissions_decorator_1.RequirePermissions)('acl.role.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new role' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_role_dto_1.CreateRoleDto]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "createRole", null);
__decorate([
    (0, common_1.Get)('roles'),
    (0, permissions_decorator_1.RequirePermissions)('acl.role.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List roles (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "getRoles", null);
__decorate([
    (0, common_1.Get)('roles/:id'),
    (0, permissions_decorator_1.RequirePermissions)('acl.role.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get role details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "getRole", null);
__decorate([
    (0, common_1.Put)('roles/:id'),
    (0, permissions_decorator_1.RequirePermissions)('acl.role.edit'),
    (0, swagger_1.ApiOperation)({ summary: 'Update role' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, create_role_dto_1.CreateRoleDto]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "updateRole", null);
__decorate([
    (0, common_1.Post)('permissions'),
    (0, permissions_decorator_1.RequirePermissions)('acl.permission.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create global permission' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_permission_dto_1.CreatePermissionDto]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "createPermission", null);
__decorate([
    (0, common_1.Get)('permissions'),
    (0, permissions_decorator_1.RequirePermissions)('acl.permission.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List permissions (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "getPermissions", null);
__decorate([
    (0, common_1.Post)('roles/:id/permissions'),
    (0, permissions_decorator_1.RequirePermissions)('acl.role.edit'),
    (0, swagger_1.ApiOperation)({ summary: 'Assign permissions to role' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, assign_permissions_dto_1.AssignPermissionsDto]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "assignPermissions", null);
__decorate([
    (0, common_1.Post)('users/:userId/roles'),
    (0, permissions_decorator_1.RequirePermissions)('acl.user.roles.edit'),
    (0, swagger_1.ApiOperation)({ summary: 'Assign role to user' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, assign_role_dto_1.AssignRoleDto]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "assignRole", null);
__decorate([
    (0, common_1.Get)('users/:userId/roles'),
    (0, permissions_decorator_1.RequirePermissions)('acl.user.roles.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user assigned roles' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], AclController.prototype, "getUserRoles", null);
exports.AclController = AclController = __decorate([
    (0, swagger_1.ApiTags)('Access Control'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('acl'),
    __metadata("design:paramtypes", [acl_service_1.AclService])
], AclController);
//# sourceMappingURL=acl.controller.js.map