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
exports.FacilityController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const facility_service_1 = require("./facility.service");
const create_ward_dto_1 = require("./dto/create-ward.dto");
const create_room_dto_1 = require("./dto/create-room.dto");
const create_bed_dto_1 = require("./dto/create-bed.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let FacilityController = class FacilityController {
    facilityService;
    constructor(facilityService) {
        this.facilityService = facilityService;
    }
    async createWard(user, dto) {
        return this.facilityService.createWard(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllWards(user, query) {
        return this.facilityService.findAllWards(BigInt(user.organizationId), query);
    }
    async findOneWard(user, id) {
        return this.facilityService.findOneWard(BigInt(user.organizationId), BigInt(id));
    }
    async updateWard(user, id, dto) {
        return this.facilityService.updateWard(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async removeWard(user, id) {
        return this.facilityService.removeWard(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
    async createRoom(user, dto) {
        return this.facilityService.createRoom(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllRooms(user, query) {
        return this.facilityService.findAllRooms(BigInt(user.organizationId), query);
    }
    async findOneRoom(user, id) {
        return this.facilityService.findOneRoom(BigInt(user.organizationId), BigInt(id));
    }
    async updateRoom(user, id, dto) {
        return this.facilityService.updateRoom(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async removeRoom(user, id) {
        return this.facilityService.removeRoom(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
    async createBed(user, dto) {
        return this.facilityService.createBed(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllBeds(user, query) {
        return this.facilityService.findAllBeds(BigInt(user.organizationId), query);
    }
    async findOneBed(user, id) {
        return this.facilityService.findOneBed(BigInt(user.organizationId), BigInt(id));
    }
    async updateBed(user, id, dto) {
        return this.facilityService.updateBed(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async removeBed(user, id) {
        return this.facilityService.removeBed(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
};
exports.FacilityController = FacilityController;
__decorate([
    (0, common_1.Post)('wards'),
    (0, permissions_decorator_1.RequirePermissions)('facility.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new hospital ward' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_ward_dto_1.CreateWardDto]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "createWard", null);
__decorate([
    (0, common_1.Get)('wards'),
    (0, permissions_decorator_1.RequirePermissions)('facility.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of wards (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "findAllWards", null);
__decorate([
    (0, common_1.Get)('wards/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get ward details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "findOneWard", null);
__decorate([
    (0, common_1.Put)('wards/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update ward details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, Object]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "updateWard", null);
__decorate([
    (0, common_1.Delete)('wards/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Soft delete a ward' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "removeWard", null);
__decorate([
    (0, common_1.Post)('rooms'),
    (0, permissions_decorator_1.RequirePermissions)('facility.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a room within a ward' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_room_dto_1.CreateRoomDto]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "createRoom", null);
__decorate([
    (0, common_1.Get)('rooms'),
    (0, permissions_decorator_1.RequirePermissions)('facility.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of rooms (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "findAllRooms", null);
__decorate([
    (0, common_1.Get)('rooms/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get room details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "findOneRoom", null);
__decorate([
    (0, common_1.Put)('rooms/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update room details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, Object]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "updateRoom", null);
__decorate([
    (0, common_1.Delete)('rooms/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Soft delete a room' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "removeRoom", null);
__decorate([
    (0, common_1.Post)('beds'),
    (0, permissions_decorator_1.RequirePermissions)('facility.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a bed inside a room' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_bed_dto_1.CreateBedDto]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "createBed", null);
__decorate([
    (0, common_1.Get)('beds'),
    (0, permissions_decorator_1.RequirePermissions)('facility.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of beds (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "findAllBeds", null);
__decorate([
    (0, common_1.Get)('beds/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get bed details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "findOneBed", null);
__decorate([
    (0, common_1.Put)('beds/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update bed details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, Object]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "updateBed", null);
__decorate([
    (0, common_1.Delete)('beds/:id'),
    (0, permissions_decorator_1.RequirePermissions)('facility.delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Soft delete a bed' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], FacilityController.prototype, "removeBed", null);
exports.FacilityController = FacilityController = __decorate([
    (0, swagger_1.ApiTags)('Facility & Wards Management'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('facility'),
    __metadata("design:paramtypes", [facility_service_1.FacilityService])
], FacilityController);
//# sourceMappingURL=facility.controller.js.map