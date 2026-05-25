import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumberString,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMedicineDto {
  @ApiProperty({ description: 'Brand/Product Name', example: 'Amoxil' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Generic Molecule Name',
    example: 'Amoxicillin',
  })
  @IsOptional()
  @IsString()
  genericName?: string;

  @ApiProperty({
    description: 'Unique Product/Barcode Code',
    example: 'MED-AMX-500',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Category ID' })
  @IsOptional()
  @IsNumberString()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'Manufacturer/Pharma Company' })
  @IsOptional()
  @IsString()
  manufacturer?: string;

  @ApiPropertyOptional({
    description: 'Dosage Form (tablet, capsule, syrup, etc.)',
    example: 'tablet',
  })
  @IsOptional()
  @IsString()
  dosageForm?: string;

  @ApiPropertyOptional({ description: 'Strength/Potency', example: '500mg' })
  @IsOptional()
  @IsString()
  strength?: string;

  @ApiPropertyOptional({ description: 'Unit of Measure', example: 'box of 30' })
  @IsOptional()
  @IsString()
  unitOfMeasure?: string;

  @ApiPropertyOptional({
    description: 'Minimum quantity to trigger reorder alerts',
    default: 100,
  })
  @IsOptional()
  @IsNumber()
  reorderLevel?: number;

  @ApiProperty({ description: 'Catalog Selling Price', example: 12.5 })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiPropertyOptional({ description: 'Average Unit Cost Price', example: 7.2 })
  @IsOptional()
  @IsNumber()
  costPrice?: number;

  @ApiPropertyOptional({ description: 'Tax Rate ID' })
  @IsOptional()
  @IsNumberString()
  taxRateId?: string;

  @ApiPropertyOptional({ description: 'Requires Prescription' })
  @IsOptional()
  @IsBoolean()
  requiresPrescription?: boolean;

  @ApiPropertyOptional({ description: 'Is Narcotic/Controlled drug' })
  @IsOptional()
  @IsBoolean()
  isNarcotic?: boolean;

  @ApiPropertyOptional({ description: 'Is Active status' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'General Description' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateMedicineBatchDto {
  @ApiProperty({ description: 'Batch Code/Number', example: 'BCH1029' })
  @IsString()
  @IsNotEmpty()
  batchNumber: string;

  @ApiProperty({ description: 'Expiration Date', example: '2027-12-31' })
  @IsNotEmpty()
  expiryDate: string;

  @ApiPropertyOptional({
    description: 'Manufacturing Date',
    example: '2025-12-01',
  })
  @IsOptional()
  manufactureDate?: string;

  @ApiProperty({ description: 'Total Quantity received', example: 1000 })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiPropertyOptional({ description: 'Initial Cost Price of batch' })
  @IsOptional()
  @IsNumber()
  costPrice?: number;

  @ApiPropertyOptional({ description: 'Selling Price of batch' })
  @IsOptional()
  @IsNumber()
  sellingPrice?: number;

  @ApiPropertyOptional({ description: 'Supplier/Vendor ID' })
  @IsOptional()
  @IsNumberString()
  supplierId?: string;
}
