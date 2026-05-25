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
exports.OpdController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const opd_service_1 = require("./opd.service");
const create_appointment_dto_1 = require("./dto/create-appointment.dto");
const create_visit_dto_1 = require("./dto/create-visit.dto");
const create_vital_dto_1 = require("./dto/create-vital.dto");
const create_prescription_dto_1 = require("./dto/create-prescription.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let OpdController = class OpdController {
    opdService;
    constructor(opdService) {
        this.opdService = opdService;
    }
    async createAppointment(user, dto) {
        return this.opdService.createAppointment(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllAppointments(user, query) {
        return this.opdService.findAllAppointments(BigInt(user.organizationId), query);
    }
    async findOneAppointment(user, id) {
        return this.opdService.findOneAppointment(BigInt(user.organizationId), BigInt(id));
    }
    async updateAppointment(user, id, dto) {
        return this.opdService.updateAppointment(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async cancelAppointment(user, id) {
        return this.opdService.cancelAppointment(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
    async createVisit(user, dto) {
        return this.opdService.createVisit(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllVisits(user, query) {
        return this.opdService.findAllVisits(BigInt(user.organizationId), query);
    }
    async findOneVisit(user, id) {
        return this.opdService.findOneVisit(BigInt(user.organizationId), BigInt(id));
    }
    async updateVisit(user, id, dto) {
        return this.opdService.updateVisit(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async createVital(user, dto) {
        return this.opdService.createVital(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async getPatientVitals(user, patientId, query) {
        return this.opdService.getPatientVitals(BigInt(user.organizationId), BigInt(patientId), query);
    }
    async createPrescription(user, dto) {
        return this.opdService.createPrescription(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async getPrescription(user, id) {
        return this.opdService.getPrescription(BigInt(user.organizationId), BigInt(id));
    }
};
exports.OpdController = OpdController;
__decorate([
    (0, common_1.Post)('appointments'),
    (0, permissions_decorator_1.RequirePermissions)('opd.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Schedule new patient appointment' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_appointment_dto_1.CreateAppointmentDto]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "createAppointment", null);
__decorate([
    (0, common_1.Get)('appointments'),
    (0, permissions_decorator_1.RequirePermissions)('opd.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get appointments list (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "findAllAppointments", null);
__decorate([
    (0, common_1.Get)('appointments/:id'),
    (0, permissions_decorator_1.RequirePermissions)('opd.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get appointment details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "findOneAppointment", null);
__decorate([
    (0, common_1.Put)('appointments/:id'),
    (0, permissions_decorator_1.RequirePermissions)('opd.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update appointment scheduling details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, Object]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "updateAppointment", null);
__decorate([
    (0, common_1.Post)('appointments/:id/cancel'),
    (0, permissions_decorator_1.RequirePermissions)('opd.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Cancel a scheduled appointment' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "cancelAppointment", null);
__decorate([
    (0, common_1.Post)('visits'),
    (0, permissions_decorator_1.RequirePermissions)('opd.create'),
    (0, swagger_1.ApiOperation)({
        summary: 'Create a new clinical visit (medical record chart)',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_visit_dto_1.CreateVisitDto]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "createVisit", null);
__decorate([
    (0, common_1.Get)('visits'),
    (0, permissions_decorator_1.RequirePermissions)('opd.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get clinical visits list (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "findAllVisits", null);
__decorate([
    (0, common_1.Get)('visits/:id'),
    (0, permissions_decorator_1.RequirePermissions)('opd.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get clinical visit details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "findOneVisit", null);
__decorate([
    (0, common_1.Put)('visits/:id'),
    (0, permissions_decorator_1.RequirePermissions)('opd.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update clinical visit record details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, Object]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "updateVisit", null);
__decorate([
    (0, common_1.Post)('vitals'),
    (0, permissions_decorator_1.RequirePermissions)('opd.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Record patient vital signs' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_vital_dto_1.CreateVitalDto]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "createVital", null);
__decorate([
    (0, common_1.Get)('patients/:patientId/vitals'),
    (0, permissions_decorator_1.RequirePermissions)('opd.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get vital signs log for a patient (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('patientId')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "getPatientVitals", null);
__decorate([
    (0, common_1.Post)('prescriptions'),
    (0, permissions_decorator_1.RequirePermissions)('opd.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Write a medical prescription' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_prescription_dto_1.CreatePrescriptionDto]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "createPrescription", null);
__decorate([
    (0, common_1.Get)('prescriptions/:id'),
    (0, permissions_decorator_1.RequirePermissions)('opd.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get prescription details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], OpdController.prototype, "getPrescription", null);
exports.OpdController = OpdController = __decorate([
    (0, swagger_1.ApiTags)('OPD & Clinical Module'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('opd'),
    __metadata("design:paramtypes", [opd_service_1.OpdService])
], OpdController);
//# sourceMappingURL=opd.controller.js.map