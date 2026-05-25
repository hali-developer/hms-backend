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
exports.InventoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const inventory_service_1 = require("./inventory.service");
const create_warehouse_dto_1 = require("./dto/create-warehouse.dto");
const record_movement_dto_1 = require("./dto/record-movement.dto");
const create_vendor_dto_1 = require("./dto/create-vendor.dto");
const create_po_dto_1 = require("./dto/create-po.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let InventoryController = class InventoryController {
    inventoryService;
    constructor(inventoryService) {
        this.inventoryService = inventoryService;
    }
    async createWarehouse(user, dto) {
        return this.inventoryService.createWarehouse(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllWarehouses(user, query) {
        return this.inventoryService.findAllWarehouses(BigInt(user.organizationId), query);
    }
    async createInventoryItem(user, dto) {
        return this.inventoryService.createInventoryItem(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findInventoryItems(user, warehouseId, query) {
        return this.inventoryService.findInventoryItems(BigInt(user.organizationId), BigInt(warehouseId), query);
    }
    async recordMovement(user, dto) {
        return this.inventoryService.recordMovement(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async createVendor(user, dto) {
        return this.inventoryService.createVendor(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllVendors(user, query) {
        return this.inventoryService.findAllVendors(BigInt(user.organizationId), query);
    }
    async createPurchaseOrder(user, dto) {
        return this.inventoryService.createPurchaseOrder(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllPurchaseOrders(user, query) {
        return this.inventoryService.findAllPurchaseOrders(BigInt(user.organizationId), query);
    }
    async findOnePurchaseOrder(user, id) {
        return this.inventoryService.findOnePurchaseOrder(BigInt(user.organizationId), BigInt(id));
    }
    async receivePurchaseOrder(user, id, dto) {
        return this.inventoryService.receivePurchaseOrder(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
};
exports.InventoryController = InventoryController;
__decorate([
    (0, common_1.Post)('warehouses'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.warehouse.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Register a new warehouse' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_warehouse_dto_1.CreateWarehouseDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "createWarehouse", null);
__decorate([
    (0, common_1.Get)('warehouses'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.warehouse.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of warehouses' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "findAllWarehouses", null);
__decorate([
    (0, common_1.Post)('items'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.item.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Register a stockable item SKU in a warehouse' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        record_movement_dto_1.CreateInventoryItemDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "createInventoryItem", null);
__decorate([
    (0, common_1.Get)('warehouses/:id/items'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.item.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of stock items in a warehouse' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "findInventoryItems", null);
__decorate([
    (0, common_1.Post)('movements'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.item.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Log a manual stock movement (In/Out/Adjustment)' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        record_movement_dto_1.RecordMovementDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "recordMovement", null);
__decorate([
    (0, common_1.Post)('vendors'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.vendor.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Add procurement supplier/vendor' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_vendor_dto_1.CreateVendorDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "createVendor", null);
__decorate([
    (0, common_1.Get)('vendors'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.vendor.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List suppliers/vendors' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "findAllVendors", null);
__decorate([
    (0, common_1.Post)('purchase-orders'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.po.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Raise/Create a Purchase Order' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_po_dto_1.CreatePurchaseOrderDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "createPurchaseOrder", null);
__decorate([
    (0, common_1.Get)('purchase-orders'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.po.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of purchase orders' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "findAllPurchaseOrders", null);
__decorate([
    (0, common_1.Get)('purchase-orders/:id'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.po.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get PO details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "findOnePurchaseOrder", null);
__decorate([
    (0, common_1.Put)('purchase-orders/:id/receive'),
    (0, permissions_decorator_1.RequirePermissions)('inventory.po.update'),
    (0, swagger_1.ApiOperation)({
        summary: 'Record items received on a PO (updates warehouse stock)',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, create_po_dto_1.ReceivePurchaseOrderDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "receivePurchaseOrder", null);
exports.InventoryController = InventoryController = __decorate([
    (0, swagger_1.ApiTags)('Inventory & Procurement Management'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('inventory'),
    __metadata("design:paramtypes", [inventory_service_1.InventoryService])
], InventoryController);
//# sourceMappingURL=inventory.controller.js.map