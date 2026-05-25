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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const audit_service_1 = require("./audit.service");
let AuditInterceptor = class AuditInterceptor {
    auditService;
    constructor(auditService) {
        this.auditService = auditService;
    }
    intercept(context, next) {
        const ctx = context.switchToHttp();
        const request = ctx.getRequest();
        const method = request.method;
        if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
            return next.handle();
        }
        const path = request.url;
        const ip = request.ip ||
            request.headers['x-forwarded-for']?.toString() ||
            '127.0.0.1';
        const userAgent = request.headers['user-agent'] || 'Unknown';
        const user = request.user;
        const pathParts = path.split('?')[0].split('/').filter(Boolean);
        const entityType = pathParts[1] || pathParts[0] || 'UnknownEntity';
        let action = 'UNKNOWN';
        if (method === 'POST')
            action = 'CREATE';
        if (method === 'PUT' || method === 'PATCH')
            action = 'UPDATE';
        if (method === 'DELETE')
            action = 'DELETE';
        const requestBody = { ...request.body };
        if (requestBody.password) {
            requestBody.password = '********';
        }
        if (requestBody.passwordHash) {
            requestBody.passwordHash = '********';
        }
        return next.handle().pipe((0, operators_1.tap)({
            next: (responseBody) => {
                const userId = user?.id ? BigInt(user.id) : undefined;
                const organizationId = user?.organizationId
                    ? BigInt(user.organizationId)
                    : undefined;
                const branchId = user?.branchId ? BigInt(user.branchId) : undefined;
                const entityId = request.params?.id ||
                    responseBody?.id ||
                    responseBody?.data?.id ||
                    'N/A';
                this.auditService.log({
                    userId,
                    organizationId,
                    branchId,
                    entityType,
                    entityId: entityId.toString(),
                    action: `${action}_${entityType.toUpperCase()}`,
                    oldValue: undefined,
                    newValue: requestBody,
                    ipAddress: ip,
                    userAgent,
                    deviceInfo: undefined,
                    metadata: {
                        path,
                        method,
                        statusCode: ctx.getResponse().statusCode,
                    },
                });
            },
        }));
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [audit_service_1.AuditService])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map