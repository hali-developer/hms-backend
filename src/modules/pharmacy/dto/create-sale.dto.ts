import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
  IsNumber,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PharmacySaleItemDto {
  @ApiProperty({ description: 'Catalog Medicine ID' })
  @IsNumberString()
  @IsNotEmpty()
  medicineId: string;

  @ApiPropertyOptional({ description: 'Specific Medicine Batch ID' })
  @IsOptional()
  @IsNumberString()
  batchId?: string;

  @ApiProperty({ description: 'Quantity Sold/Dispensed', example: 2 })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({ description: 'Unit Selling Price', example: 12.5 })
  @IsNumber()
  @IsNotEmpty()
  unitPrice: number;

  @ApiPropertyOptional({ description: 'Discount Applied', default: 0 })
  @IsOptional()
  @IsNumber()
  discount?: number;

  @ApiPropertyOptional({ description: 'Tax Amount', default: 0 })
  @IsOptional()
  @IsNumber()
  taxAmount?: number;
}

export class CreatePharmacySaleDto {
  @ApiPropertyOptional({ description: 'Patient ID' })
  @IsOptional()
  @IsNumberString()
  patientId?: string;

  @ApiPropertyOptional({ description: 'Prescription ID' })
  @IsOptional()
  @IsNumberString()
  prescriptionId?: string;

  @ApiPropertyOptional({
    description: 'Payment Method (cash, card, online)',
    default: 'cash',
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({ description: 'Sales Notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: [PharmacySaleItemDto],
    description: 'List of products dispensed',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PharmacySaleItemDto)
  items: PharmacySaleItemDto[];
}
