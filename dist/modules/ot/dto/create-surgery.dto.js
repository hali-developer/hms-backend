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
exports.UpdateSurgeryDto = exports.CreateSurgeryDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateSurgeryDto {
    patientId;
    admissionId;
    surgeonId;
    anesthetistId;
    surgeryDate;
    startTime;
    endTime;
    procedureName;
    procedureCode;
    operationTheater;
    anesthesiaType;
}
exports.CreateSurgeryDto = CreateSurgeryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Patient ID' }),
    (0, class_validator_1.IsNumberString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "patientId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Admission ID (if inpatient)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumberString)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "admissionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Surgeon (Doctor) ID' }),
    (0, class_validator_1.IsNumberString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "surgeonId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Anesthetist (Doctor) ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumberString)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "anesthetistId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Date of Surgery', example: '2026-06-01' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "surgeryDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Start Time', example: '09:00' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "startTime", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'End Time', example: '11:30' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "endTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Procedure Name', example: 'Appendectomy' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "procedureName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Procedure Code', example: 'CPT-44950' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "procedureCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Operation Theater Name/No.',
        example: 'OT-1',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "operationTheater", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Anesthesia Type (general, local, spinal, etc.)',
        example: 'general',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSurgeryDto.prototype, "anesthesiaType", void 0);
class UpdateSurgeryDto {
    status;
    startTime;
    endTime;
    operationNotes;
    complications;
}
exports.UpdateSurgeryDto = UpdateSurgeryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Surgery Status (scheduled, in_progress, completed, cancelled)',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSurgeryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Start Time', example: '09:15' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSurgeryDto.prototype, "startTime", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'End Time', example: '11:45' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSurgeryDto.prototype, "endTime", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Post-op Operation Notes' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSurgeryDto.prototype, "operationNotes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Surgical Complications (if any)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSurgeryDto.prototype, "complications", void 0);
//# sourceMappingURL=create-surgery.dto.js.map