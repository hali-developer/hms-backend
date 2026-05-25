import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSurgeryDto {
  @ApiProperty({ description: 'Patient ID' })
  @IsNumberString()
  @IsNotEmpty()
  patientId: string;

  @ApiPropertyOptional({ description: 'Admission ID (if inpatient)' })
  @IsOptional()
  @IsNumberString()
  admissionId?: string;

  @ApiProperty({ description: 'Surgeon (Doctor) ID' })
  @IsNumberString()
  @IsNotEmpty()
  surgeonId: string;

  @ApiPropertyOptional({ description: 'Anesthetist (Doctor) ID' })
  @IsOptional()
  @IsNumberString()
  anesthetistId?: string;

  @ApiProperty({ description: 'Date of Surgery', example: '2026-06-01' })
  @IsNotEmpty()
  @IsString()
  surgeryDate: string;

  @ApiPropertyOptional({ description: 'Start Time', example: '09:00' })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional({ description: 'End Time', example: '11:30' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiProperty({ description: 'Procedure Name', example: 'Appendectomy' })
  @IsString()
  @IsNotEmpty()
  procedureName: string;

  @ApiPropertyOptional({ description: 'Procedure Code', example: 'CPT-44950' })
  @IsOptional()
  @IsString()
  procedureCode?: string;

  @ApiPropertyOptional({
    description: 'Operation Theater Name/No.',
    example: 'OT-1',
  })
  @IsOptional()
  @IsString()
  operationTheater?: string;

  @ApiPropertyOptional({
    description: 'Anesthesia Type (general, local, spinal, etc.)',
    example: 'general',
  })
  @IsOptional()
  @IsString()
  anesthesiaType?: string;
}

export class UpdateSurgeryDto {
  @ApiPropertyOptional({
    description:
      'Surgery Status (scheduled, in_progress, completed, cancelled)',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Start Time', example: '09:15' })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional({ description: 'End Time', example: '11:45' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({ description: 'Post-op Operation Notes' })
  @IsOptional()
  @IsString()
  operationNotes?: string;

  @ApiPropertyOptional({ description: 'Surgical Complications (if any)' })
  @IsOptional()
  @IsString()
  complications?: string;
}
