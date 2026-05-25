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
exports.HrmController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const hrm_service_1 = require("./hrm.service");
const create_employee_dto_1 = require("./dto/create-employee.dto");
const record_attendance_dto_1 = require("./dto/record-attendance.dto");
const request_leave_dto_1 = require("./dto/request-leave.dto");
const process_payroll_dto_1 = require("./dto/process-payroll.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../../core/auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../../core/acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let HrmController = class HrmController {
    hrmService;
    constructor(hrmService) {
        this.hrmService = hrmService;
    }
    async createDesignation(user, dto) {
        return this.hrmService.createDesignation(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllDesignations(user, query) {
        return this.hrmService.findAllDesignations(BigInt(user.organizationId), query);
    }
    async createEmployee(user, dto) {
        return this.hrmService.createEmployee(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async findAllEmployees(user, query) {
        return this.hrmService.findAllEmployees(BigInt(user.organizationId), query);
    }
    async findOneEmployee(user, id) {
        return this.hrmService.findOneEmployee(BigInt(user.organizationId), BigInt(id));
    }
    async recordAttendance(user, dto) {
        return this.hrmService.recordAttendance(BigInt(user.organizationId), dto, BigInt(user.id));
    }
    async requestLeave(user, dto) {
        return this.hrmService.requestLeave(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
    async approveLeave(user, id) {
        return this.hrmService.approveLeave(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
    async processPayroll(user, dto) {
        return this.hrmService.processPayroll(BigInt(user.organizationId), dto, BigInt(user.id), user.branchId ? BigInt(user.branchId) : undefined);
    }
};
exports.HrmController = HrmController;
__decorate([
    (0, common_1.Post)('designations'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new employee designation/job role' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_employee_dto_1.CreateDesignationDto]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "createDesignation", null);
__decorate([
    (0, common_1.Get)('designations'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List all employee designations' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "findAllDesignations", null);
__decorate([
    (0, common_1.Post)('employees'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Onboard/Add a new hospital employee' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_employee_dto_1.CreateEmployeeDto]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "createEmployee", null);
__decorate([
    (0, common_1.Get)('employees'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List all hospital employees' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "findAllEmployees", null);
__decorate([
    (0, common_1.Get)('employees/:id'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.view'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get employee details profile, attendance & payroll',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "findOneEmployee", null);
__decorate([
    (0, common_1.Post)('attendance'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Log employee check-in or check-out' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        record_attendance_dto_1.RecordAttendanceDto]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "recordAttendance", null);
__decorate([
    (0, common_1.Post)('leaves'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit a leave request' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        request_leave_dto_1.RequestLeaveDto]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "requestLeave", null);
__decorate([
    (0, common_1.Put)('leaves/:id/approve'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.update'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve a pending leave request' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "approveLeave", null);
__decorate([
    (0, common_1.Post)('payroll/process'),
    (0, permissions_decorator_1.RequirePermissions)('hrm.employee.update'),
    (0, swagger_1.ApiOperation)({
        summary: 'Process salary payroll payment (posts balanced ledger entry)',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        process_payroll_dto_1.ProcessPayrollDto]),
    __metadata("design:returntype", Promise)
], HrmController.prototype, "processPayroll", null);
exports.HrmController = HrmController = __decorate([
    (0, swagger_1.ApiTags)('Human Resource Management (HRM)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('hr'),
    __metadata("design:paramtypes", [hrm_service_1.HrmService])
], HrmController);
//# sourceMappingURL=hrm.controller.js.map