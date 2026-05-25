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
exports.IpdController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const ipd_service_1 = require("./ipd.service");
const create_admission_dto_1 = require("./dto/create-admission.dto");
const nursing_note_dto_1 = require("./dto/nursing-note.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let IpdController = class IpdController {
    ipdService;
    constructor(ipdService) {
        this.ipdService = ipdService;
    }
    async createAdmission(user, dto) {
        return this.ipdService.createAdmission(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllAdmissions(user, query) {
        return this.ipdService.findAllAdmissions(BigInt(user.organizationId), query);
    }
    async findOneAdmission(user, id) {
        return this.ipdService.findOneAdmission(BigInt(user.organizationId), BigInt(id));
    }
    async dischargeAdmission(user, id, dto) {
        return this.ipdService.dischargeAdmission(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id));
    }
    async addNursingNote(user, id, dto) {
        return this.ipdService.addNursingNote(BigInt(user.organizationId), BigInt(id), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findNursingNotes(user, id) {
        return this.ipdService.findNursingNotes(BigInt(user.organizationId), BigInt(id));
    }
};
exports.IpdController = IpdController;
__decorate([
    (0, common_1.Post)('admissions'),
    (0, permissions_decorator_1.RequirePermissions)('ipd.admission.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Admit a patient (create admission record)' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_admission_dto_1.CreateAdmissionDto]),
    __metadata("design:returntype", Promise)
], IpdController.prototype, "createAdmission", null);
__decorate([
    (0, common_1.Get)('admissions'),
    (0, permissions_decorator_1.RequirePermissions)('ipd.admission.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get list of inpatient admissions' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], IpdController.prototype, "findAllAdmissions", null);
__decorate([
    (0, common_1.Get)('admissions/:id'),
    (0, permissions_decorator_1.RequirePermissions)('ipd.admission.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get admission detail by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], IpdController.prototype, "findOneAdmission", null);
__decorate([
    (0, common_1.Post)('admissions/:id/discharge'),
    (0, permissions_decorator_1.RequirePermissions)('ipd.admission.update'),
    (0, swagger_1.ApiOperation)({
        summary: 'Process patient discharge and release allocated bed',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, create_admission_dto_1.DischargeAdmissionDto]),
    __metadata("design:returntype", Promise)
], IpdController.prototype, "dischargeAdmission", null);
__decorate([
    (0, common_1.Post)('admissions/:id/notes'),
    (0, permissions_decorator_1.RequirePermissions)('ipd.notes.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Add a new nursing observation/progress note' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, nursing_note_dto_1.CreateNursingNoteDto]),
    __metadata("design:returntype", Promise)
], IpdController.prototype, "addNursingNote", null);
__decorate([
    (0, common_1.Get)('admissions/:id/notes'),
    (0, permissions_decorator_1.RequirePermissions)('ipd.notes.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all nursing notes for an admission' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], IpdController.prototype, "findNursingNotes", null);
exports.IpdController = IpdController = __decorate([
    (0, swagger_1.ApiTags)('Inpatient Department (IPD) Management'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('ipd'),
    __metadata("design:paramtypes", [ipd_service_1.IpdService])
], IpdController);
//# sourceMappingURL=ipd.controller.js.map