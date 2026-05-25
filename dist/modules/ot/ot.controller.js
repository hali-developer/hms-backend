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
exports.OtController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const ot_service_1 = require("./ot.service");
const create_surgery_dto_1 = require("./dto/create-surgery.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let OtController = class OtController {
    otService;
    constructor(otService) {
        this.otService = otService;
    }
    async scheduleSurgery(user, dto) {
        return this.otService.scheduleSurgery(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllSurgeries(user, query) {
        return this.otService.findAllSurgeries(BigInt(user.organizationId), query);
    }
    async findOneSurgery(user, id) {
        return this.otService.findOneSurgery(BigInt(user.organizationId), BigInt(id));
    }
    async updateSurgery(user, id, dto) {
        return this.otService.updateSurgery(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
};
exports.OtController = OtController;
__decorate([
    (0, common_1.Post)('surgeries'),
    (0, permissions_decorator_1.RequirePermissions)('ot.surgery.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Schedule a new surgery' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_surgery_dto_1.CreateSurgeryDto]),
    __metadata("design:returntype", Promise)
], OtController.prototype, "scheduleSurgery", null);
__decorate([
    (0, common_1.Get)('surgeries'),
    (0, permissions_decorator_1.RequirePermissions)('ot.surgery.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of scheduled or completed surgeries' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], OtController.prototype, "findAllSurgeries", null);
__decorate([
    (0, common_1.Get)('surgeries/:id'),
    (0, permissions_decorator_1.RequirePermissions)('ot.surgery.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get surgery detail' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], OtController.prototype, "findOneSurgery", null);
__decorate([
    (0, common_1.Put)('surgeries/:id'),
    (0, permissions_decorator_1.RequirePermissions)('ot.surgery.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update surgery logs, times, notes, status' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, create_surgery_dto_1.UpdateSurgeryDto]),
    __metadata("design:returntype", Promise)
], OtController.prototype, "updateSurgery", null);
exports.OtController = OtController = __decorate([
    (0, swagger_1.ApiTags)('Operation Theater (OT) Management'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('ot'),
    __metadata("design:paramtypes", [ot_service_1.OtService])
], OtController);
//# sourceMappingURL=ot.controller.js.map