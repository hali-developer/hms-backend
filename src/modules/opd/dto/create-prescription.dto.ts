import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
  IsNumber,
  IsBoolean,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PrescriptionItemDto {
  @ApiPropertyOptional({ description: 'Catalog Medicine ID (if registered)' })
  @IsOptional()
  @IsNumberString()
  medicineId?: string;

  @ApiProperty({
    description: 'Medicine Name/Generic Name',
    example: 'Amoxicillin 500mg',
  })
  @IsString()
  @IsNotEmpty()
  medicineName: string;

  @ApiProperty({ description: 'Dosage instructions', example: '1 tablet' })
  @IsString()
  @IsNotEmpty()
  dosage: string;

  @ApiProperty({ description: 'Frequency', example: 'Three times daily' })
  @IsString()
  @IsNotEmpty()
  frequency: string;

  @ApiProperty({ description: 'Duration of course', example: '7 days' })
  @IsString()
  @IsNotEmpty()
  duration: string;

  @ApiPropertyOptional({
    description: 'Route of administration',
    example: 'oral',
  })
  @IsOptional()
  @IsString()
  route?: string;

  @ApiPropertyOptional({
    description: 'Special instructions',
    example: 'Take after meals',
  })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({
    description: 'Total Dispensing Quantity',
    example: 21,
  })
  @IsOptional()
  @IsNumber()
  quantity?: number;
}

export class CreatePrescriptionDto {
  @ApiProperty({ description: 'Patient ID' })
  @IsNumberString()
  @IsNotEmpty()
  patientId: string;

  @ApiPropertyOptional({ description: 'Visit ID' })
  @IsOptional()
  @IsNumberString()
  visitId?: string;

  @ApiPropertyOptional({ description: 'Admission ID' })
  @IsOptional()
  @IsNumberString()
  admissionId?: string;

  @ApiPropertyOptional({ description: 'Prescription Notes/Summary' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: [PrescriptionItemDto],
    description: 'Prescribed medicines list',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items: PrescriptionItemDto[];
}
