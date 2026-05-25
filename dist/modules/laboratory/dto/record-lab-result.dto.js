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
exports.RecordLabResultDto = exports.ParamResultDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class ParamResultDto {
    parameterId;
    parameterName;
    value;
    unit;
    normalRange;
    isAbnormal;
    remarks;
}
exports.ParamResultDto = ParamResultDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Catalog Parameter ID' }),
    (0, class_validator_1.IsNumberString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ParamResultDto.prototype, "parameterId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Parameter Name', example: 'Hemoglobin' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ParamResultDto.prototype, "parameterName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Recorded Value String',
        example: '14.2',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ParamResultDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Measurement Unit', example: 'g/dL' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ParamResultDto.prototype, "unit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Normal Reference Range applied' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ParamResultDto.prototype, "normalRange", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Flagged as abnormal' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ParamResultDto.prototype, "isAbnormal", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Remarks' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ParamResultDto.prototype, "remarks", void 0);
class RecordLabResultDto {
    results;
}
exports.RecordLabResultDto = RecordLabResultDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [ParamResultDto],
        description: 'Detailed result readings per parameter',
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ParamResultDto),
    __metadata("design:type", Array)
], RecordLabResultDto.prototype, "results", void 0);
//# sourceMappingURL=record-lab-result.dto.js.map