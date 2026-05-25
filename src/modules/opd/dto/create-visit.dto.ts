import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateVisitDto {
  @ApiProperty({ description: 'Patient ID' })
  @IsNumberString()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty({ description: 'Doctor ID' })
  @IsNumberString()
  @IsNotEmpty()
  doctorId: string;

  @ApiPropertyOptional({ description: 'Associated Appointment ID' })
  @IsOptional()
  @IsNumberString()
  appointmentId?: string;

  @ApiPropertyOptional({
    description: 'Visit Type (opd, emergency, follow_up)',
    default: 'opd',
  })
  @IsOptional()
  @IsString()
  visitType?: string;

  @ApiPropertyOptional({
    description: 'Visit Status (in_progress, completed, referred)',
    default: 'in_progress',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Chief Complaint' })
  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @ApiPropertyOptional({ description: 'Diagnosis codes/names as JSON array' })
  @IsOptional()
  diagnosis?: any;

  @ApiPropertyOptional({ description: 'Clinical Notes' })
  @IsOptional()
  @IsString()
  clinicalNotes?: string;

  @ApiPropertyOptional({ description: 'Physical Examination Details' })
  @IsOptional()
  @IsString()
  examination?: string;

  @ApiPropertyOptional({ description: 'Treatment/Clinical Plan' })
  @IsOptional()
  @IsString()
  plan?: string;

  @ApiPropertyOptional({ description: 'Follow Up Date' })
  @IsOptional()
  @IsDateString()
  followUpDate?: string;
}
