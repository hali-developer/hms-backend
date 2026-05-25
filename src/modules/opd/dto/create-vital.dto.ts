import {
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsString,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateVitalDto {
  @ApiProperty({ description: 'Patient ID' })
  @IsNumberString()
  @IsNotEmpty()
  patientId: string;

  @ApiPropertyOptional({ description: 'Associated Visit ID' })
  @IsOptional()
  @IsNumberString()
  visitId?: string;

  @ApiPropertyOptional({ description: 'Associated Admission ID' })
  @IsOptional()
  @IsNumberString()
  admissionId?: string;

  @ApiPropertyOptional({
    description: 'Body Temperature (Celsius)',
    example: 37.2,
  })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiPropertyOptional({
    description: 'Blood Pressure Systolic (mmHg)',
    example: 120,
  })
  @IsOptional()
  @IsNumber()
  bloodPressureSystolic?: number;

  @ApiPropertyOptional({
    description: 'Blood Pressure Diastolic (mmHg)',
    example: 80,
  })
  @IsOptional()
  @IsNumber()
  bloodPressureDiastolic?: number;

  @ApiPropertyOptional({ description: 'Heart Rate (bpm)', example: 72 })
  @IsOptional()
  @IsNumber()
  heartRate?: number;

  @ApiPropertyOptional({
    description: 'Respiratory Rate (breaths/min)',
    example: 16,
  })
  @IsOptional()
  @IsNumber()
  respiratoryRate?: number;

  @ApiPropertyOptional({
    description: 'Oxygen Saturation SpO2 (%)',
    example: 98.5,
  })
  @IsOptional()
  @IsNumber()
  oxygenSaturation?: number;

  @ApiPropertyOptional({ description: 'Weight (kg)', example: 70.5 })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiPropertyOptional({ description: 'Height (cm)', example: 175 })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiPropertyOptional({ description: 'Body Mass Index BMI', example: 23.0 })
  @IsOptional()
  @IsNumber()
  bmi?: number;

  @ApiPropertyOptional({ description: 'Pain Score (0-10)', example: 2 })
  @IsOptional()
  @IsNumber()
  painScore?: number;

  @ApiPropertyOptional({
    description: 'Blood Glucose Level (mg/dL)',
    example: 95.0,
  })
  @IsOptional()
  @IsNumber()
  bloodSugar?: number;

  @ApiPropertyOptional({ description: 'General Vitals Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
