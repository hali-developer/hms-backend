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
exports.PharmacyController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const pharmacy_service_1 = require("./pharmacy.service");
const create_medicine_dto_1 = require("./dto/create-medicine.dto");
const create_sale_dto_1 = require("./dto/create-sale.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let PharmacyController = class PharmacyController {
    pharmacyService;
    constructor(pharmacyService) {
        this.pharmacyService = pharmacyService;
    }
    async createMedicine(user, dto) {
        return this.pharmacyService.createMedicine(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllMedicines(user, query) {
        return this.pharmacyService.findAllMedicines(BigInt(user.organizationId), query);
    }
    async findOneMedicine(user, id) {
        return this.pharmacyService.findOneMedicine(BigInt(user.organizationId), BigInt(id));
    }
    async updateMedicine(user, id, dto) {
        return this.pharmacyService.updateMedicine(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async addMedicineBatch(user, id, dto) {
        return this.pharmacyService.addMedicineBatch(BigInt(user.organizationId), BigInt(id), dto);
    }
    async createSale(user, dto) {
        return this.pharmacyService.createSale(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
};
exports.PharmacyController = PharmacyController;
__decorate([
    (0, common_1.Post)('medicines'),
    (0, permissions_decorator_1.RequirePermissions)('pharmacy.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Register/Add new medicine' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_medicine_dto_1.CreateMedicineDto]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "createMedicine", null);
__decorate([
    (0, common_1.Get)('medicines'),
    (0, permissions_decorator_1.RequirePermissions)('pharmacy.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of medicines (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "findAllMedicines", null);
__decorate([
    (0, common_1.Get)('medicines/:id'),
    (0, permissions_decorator_1.RequirePermissions)('pharmacy.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get medicine profile and batch inventories' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "findOneMedicine", null);
__decorate([
    (0, common_1.Put)('medicines/:id'),
    (0, permissions_decorator_1.RequirePermissions)('pharmacy.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update medicine details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, Object]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "updateMedicine", null);
__decorate([
    (0, common_1.Post)('medicines/:id/batches'),
    (0, permissions_decorator_1.RequirePermissions)('pharmacy.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Add a new inventory batch to a medicine' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, create_medicine_dto_1.CreateMedicineBatchDto]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "addMedicineBatch", null);
__decorate([
    (0, common_1.Post)('sales'),
    (0, permissions_decorator_1.RequirePermissions)('pharmacy.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Process pharmacy sale / dispense prescription' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_sale_dto_1.CreatePharmacySaleDto]),
    __metadata("design:returntype", Promise)
], PharmacyController.prototype, "createSale", null);
exports.PharmacyController = PharmacyController = __decorate([
    (0, swagger_1.ApiTags)('Pharmacy & Dispensing Management'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('pharmacy'),
    __metadata("design:paramtypes", [pharmacy_service_1.PharmacyService])
], PharmacyController);
//# sourceMappingURL=pharmacy.controller.js.map