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
exports.CreateVitalDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateVitalDto {
    patientId;
    visitId;
    admissionId;
    temperature;
    bloodPressureSystolic;
    bloodPressureDiastolic;
    heartRate;
    respiratoryRate;
    oxygenSaturation;
    weight;
    height;
    bmi;
    painScore;
    bloodSugar;
    notes;
}
exports.CreateVitalDto = CreateVitalDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Patient ID' }),
    (0, class_validator_1.IsNumberString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateVitalDto.prototype, "patientId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Associated Visit ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumberString)(),
    __metadata("design:type", String)
], CreateVitalDto.prototype, "visitId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Associated Admission ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumberString)(),
    __metadata("design:type", String)
], CreateVitalDto.prototype, "admissionId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Body Temperature (Celsius)',
        example: 37.2,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "temperature", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Blood Pressure Systolic (mmHg)',
        example: 120,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "bloodPressureSystolic", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Blood Pressure Diastolic (mmHg)',
        example: 80,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "bloodPressureDiastolic", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Heart Rate (bpm)', example: 72 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "heartRate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Respiratory Rate (breaths/min)',
        example: 16,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "respiratoryRate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Oxygen Saturation SpO2 (%)',
        example: 98.5,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "oxygenSaturation", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Weight (kg)', example: 70.5 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "weight", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Height (cm)', example: 175 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "height", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Body Mass Index BMI', example: 23.0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "bmi", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Pain Score (0-10)', example: 2 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "painScore", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Blood Glucose Level (mg/dL)',
        example: 95.0,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateVitalDto.prototype, "bloodSugar", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'General Vitals Notes' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateVitalDto.prototype, "notes", void 0);
//# sourceMappingURL=create-vital.dto.js.map