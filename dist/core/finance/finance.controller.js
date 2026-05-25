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
exports.FinanceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const finance_service_1 = require("./finance.service");
const create_account_dto_1 = require("./dto/create-account.dto");
const create_journal_entry_dto_1 = require("./dto/create-journal-entry.dto");
const create_invoice_dto_1 = require("./dto/create-invoice.dto");
const record_payment_dto_1 = require("./dto/record-payment.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const current_user_decorator_1 = require("../../shared/decorators/current-user.decorator");
const authenticated_request_interface_1 = require("../../shared/interfaces/authenticated-request.interface");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const rbac_guard_1 = require("../acl/guards/rbac.guard");
const permissions_decorator_1 = require("../../shared/decorators/permissions.decorator");
const api_paginated_decorator_1 = require("../../shared/decorators/api-paginated.decorator");
let FinanceController = class FinanceController {
    financeService;
    constructor(financeService) {
        this.financeService = financeService;
    }
    async createAccount(user, dto) {
        return this.financeService.createAccount(BigInt(user.organizationId), dto, BigInt(user.id));
    }
    async getAccounts(user, query) {
        return this.financeService.getAccounts(BigInt(user.organizationId), query);
    }
    async createJournalEntry(user, dto) {
        return this.financeService.createJournalEntry(BigInt(user.organizationId), dto, BigInt(user.id));
    }
    async getJournalEntries(user, query) {
        return this.financeService.getJournalEntries(BigInt(user.organizationId), query);
    }
    async postJournalEntry(user, id) {
        return this.financeService.postJournalEntry(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
    async reverseJournalEntry(user, id) {
        return this.financeService.reverseJournalEntry(BigInt(user.organizationId), BigInt(id), BigInt(user.id));
    }
    async getAccountLedger(user, id, query) {
        return this.financeService.getAccountLedger(BigInt(user.organizationId), BigInt(id), query);
    }
    async getTrialBalance(user) {
        return this.financeService.getTrialBalance(BigInt(user.organizationId));
    }
    async createInvoice(user, dto) {
        return this.financeService.createInvoice(BigInt(user.organizationId), dto, BigInt(user.id));
    }
    async recordPayment(user, dto) {
        return this.financeService.recordPayment(BigInt(user.organizationId), dto, BigInt(user.id));
    }
    async getSummary(user) {
        return this.financeService.getFinancialSummary(BigInt(user.organizationId));
    }
};
exports.FinanceController = FinanceController;
__decorate([
    (0, common_1.Post)('accounts'),
    (0, permissions_decorator_1.RequirePermissions)('finance.account.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new general ledger account' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_account_dto_1.CreateAccountDto]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "createAccount", null);
__decorate([
    (0, common_1.Get)('accounts'),
    (0, permissions_decorator_1.RequirePermissions)('finance.account.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get Chart of Accounts' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "getAccounts", null);
__decorate([
    (0, common_1.Post)('journal-entries'),
    (0, permissions_decorator_1.RequirePermissions)('finance.journal.create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a double-entry journal entry (balanced)' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_journal_entry_dto_1.CreateJournalEntryDto]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "createJournalEntry", null);
__decorate([
    (0, common_1.Get)('journal-entries'),
    (0, permissions_decorator_1.RequirePermissions)('finance.journal.view'),
    (0, swagger_1.ApiOperation)({ summary: 'List journal entries (paginated)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "getJournalEntries", null);
__decorate([
    (0, common_1.Post)('journal-entries/:id/post'),
    (0, permissions_decorator_1.RequirePermissions)('finance.journal.post'),
    (0, swagger_1.ApiOperation)({
        summary: 'Post and commit a draft journal entry to active balances',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "postJournalEntry", null);
__decorate([
    (0, common_1.Post)('journal-entries/:id/reverse'),
    (0, permissions_decorator_1.RequirePermissions)('finance.journal.reverse'),
    (0, swagger_1.ApiOperation)({
        summary: 'Create an offsetting reverse entry for a posted journal entry',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "reverseJournalEntry", null);
__decorate([
    (0, common_1.Get)('accounts/:id/ledger'),
    (0, permissions_decorator_1.RequirePermissions)('finance.ledger.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Get account general ledger items (posted)' }),
    (0, api_paginated_decorator_1.ApiPaginatedResponse)(Object),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser, String, pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "getAccountLedger", null);
__decorate([
    (0, common_1.Get)('trial-balance'),
    (0, permissions_decorator_1.RequirePermissions)('finance.report.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate system trial balance report' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "getTrialBalance", null);
__decorate([
    (0, common_1.Post)('invoices'),
    (0, permissions_decorator_1.RequirePermissions)('finance.invoice.create'),
    (0, swagger_1.ApiOperation)({
        summary: 'Create invoice & auto-produce invoice journal transactions',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        create_invoice_dto_1.CreateInvoiceDto]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "createInvoice", null);
__decorate([
    (0, common_1.Post)('payments'),
    (0, permissions_decorator_1.RequirePermissions)('finance.payment.create'),
    (0, swagger_1.ApiOperation)({
        summary: 'Record invoice payment receipt & auto-balance Cash/AR ledgers',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser,
        record_payment_dto_1.RecordPaymentDto]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "recordPayment", null);
__decorate([
    (0, common_1.Get)('summary'),
    (0, permissions_decorator_1.RequirePermissions)('finance.report.view'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve financial dashboard summaries' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [authenticated_request_interface_1.AuthenticatedUser]),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "getSummary", null);
exports.FinanceController = FinanceController = __decorate([
    (0, swagger_1.ApiTags)('Finance Engine'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, rbac_guard_1.RbacGuard),
    (0, common_1.Controller)('finance'),
    __metadata("design:paramtypes", [finance_service_1.FinanceService])
], FinanceController);
//# sourceMappingURL=finance.controller.js.map