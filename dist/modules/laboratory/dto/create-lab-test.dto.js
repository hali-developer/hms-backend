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
exports.CreateLabCategoryDto = exports.CreateLabTestDto = exports.LabParameterDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class LabParameterDto {
    name;
    code;
    unit;
    normalRangeMale;
    normalRangeFemale;
    normalRangeChild;
    dataType;
    options;
    sortOrder;
}
exports.LabParameterDto = LabParameterDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Parameter Name', example: 'Hemoglobin' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], LabParameterDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Parameter Code', example: 'HB' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], LabParameterDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Measurement Unit', example: 'g/dL' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LabParameterDto.prototype, "unit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Normal Range for Male patients',
        example: '13.5 - 17.5',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LabParameterDto.prototype, "normalRangeMale", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Normal Range for Female patients',
        example: '12.0 - 15.5',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LabParameterDto.prototype, "normalRangeFemale", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Normal Range for Children',
        example: '11.0 - 14.5',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LabParameterDto.prototype, "normalRangeChild", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Parameter Data Type (numeric, text, option)',
        default: 'numeric',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LabParameterDto.prototype, "dataType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Valid options as JSON array if type is option',
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], LabParameterDto.prototype, "options", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Sort Order' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], LabParameterDto.prototype, "sortOrder", void 0);
class CreateLabTestDto {
    name;
    code;
    categoryId;
    departmentId;
    sampleType;
    price;
    turnaroundTime;
    description;
    instructions;
    isActive;
    parameters;
}
exports.CreateLabTestDto = CreateLabTestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Test Name', example: 'Complete Blood Count' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateLabTestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Unique Test Code', example: 'CBC' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateLabTestDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Catalog Category ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumberString)(),
    __metadata("design:type", String)
], CreateLabTestDto.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Assigned Department ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumberString)(),
    __metadata("design:type", String)
], CreateLabTestDto.prototype, "departmentId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Required Sample Type',
        example: 'EDTA Whole Blood',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLabTestDto.prototype, "sampleType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Test Base Price', example: 35.0 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Number)
], CreateLabTestDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Turnaround Time (in minutes)',
        example: 120,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateLabTestDto.prototype, "turnaroundTime", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Test Description' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLabTestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Pre-test instructions',
        example: 'Fasting not required',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateLabTestDto.prototype, "instructions", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Is Active' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateLabTestDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [LabParameterDto],
        description: 'Detailed parameters for reporting values',
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => LabParameterDto),
    __metadata("design:type", Array)
], CreateLabTestDto.prototype, "parameters", void 0);
class CreateLabCategoryDto {
    name;
    code;
    isActive;
}
exports.CreateLabCategoryDto = CreateLabCategoryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Category Name', example: 'Hematology' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateLabCategoryDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Unique Category Code', example: 'HEM' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateLabCategoryDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Is Active' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateLabCategoryDto.prototype, "isActive", void 0);
//# sourceMappingURL=create-lab-test.dto.js.map