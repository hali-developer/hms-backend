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
exports.CallQueueDto = exports.IssueQueueDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class IssueQueueDto {
    queueName;
    patientId;
}
exports.IssueQueueDto = IssueQueueDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Target queue name/department',
        example: 'OPD Consultation Queue',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], IssueQueueDto.prototype, "queueName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Patient ID (if registered)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumberString)(),
    __metadata("design:type", String)
], IssueQueueDto.prototype, "patientId", void 0);
class CallQueueDto {
    counterId;
}
exports.CallQueueDto = CallQueueDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Service counter name/number',
        example: 'Counter 3',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CallQueueDto.prototype, "counterId", void 0);
//# sourceMappingURL=issue-queue.dto.js.map