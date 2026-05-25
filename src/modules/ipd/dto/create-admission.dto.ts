import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAdmissionDto {
  @ApiProperty({ description: 'Patient ID' })
  @IsNumberString()
  @IsNotEmpty()
  patientId: string;

  @ApiPropertyOptional({ description: 'Bed ID for allocation' })
  @IsOptional()
  @IsNumberString()
  bedId?: string;

  @ApiPropertyOptional({ description: 'Attending Doctor ID' })
  @IsOptional()
  @IsNumberString()
  attendingDoctorId?: string;

  @ApiPropertyOptional({
    description: 'Admission Type (elective, emergency, transfer)',
    default: 'elective',
  })
  @IsOptional()
  @IsString()
  admissionType?: string;

  @ApiPropertyOptional({ description: 'Chief Complaint' })
  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @ApiPropertyOptional({ description: 'Initial Diagnosis list' })
  @IsOptional()
  @IsArray()
  diagnosis?: string[];

  @ApiPropertyOptional({ description: 'Initial Treatment Plan' })
  @IsOptional()
  @IsString()
  treatmentPlan?: string;
}

export class DischargeAdmissionDto {
  @ApiPropertyOptional({ description: 'Discharge Summary' })
  @IsOptional()
  @IsString()
  dischargeSummary?: string;
}
