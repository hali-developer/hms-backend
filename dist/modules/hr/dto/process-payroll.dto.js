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
exports.ProcessPayrollDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class ProcessPayrollDto {
    employeeId;
    payrollMonth;
    payrollYear;
    allowances;
    deductions;
    overtimePay;
    taxDeduction;
}
exports.ProcessPayrollDto = ProcessPayrollDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Employee ID' }),
    (0, class_validator_1.IsNumberString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ProcessPayrollDto.prototype, "employeeId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payroll Month (1-12)', example: 5 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Number)
], ProcessPayrollDto.prototype, "payrollMonth", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payroll Year', example: 2026 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Number)
], ProcessPayrollDto.prototype, "payrollYear", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Allowances/Bonuses', default: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ProcessPayrollDto.prototype, "allowances", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Salary Deductions', default: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ProcessPayrollDto.prototype, "deductions", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Overtime compensation pay', default: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ProcessPayrollDto.prototype, "overtimePay", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Income Tax Deduction', default: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ProcessPayrollDto.prototype, "taxDeduction", void 0);
//# sourceMappingURL=process-payroll.dto.js.map