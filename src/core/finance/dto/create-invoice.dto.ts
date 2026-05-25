import {
  IsNotEmpty,
  IsString,
  IsArray,
  IsOptional,
  ValidateNested,
  IsNumber,
  Min,
  IsDateString,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InvoiceItemDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ default: 1 })
  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number = 0;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  taxRate?: number = 0;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  serviceId?: string; // string-serialized BigInt

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  itemType?: string; // service, medicine, lab_test, room_charge
}

export class CreateInvoiceDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  invoiceDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ enum: ['sales', 'purchase', 'credit_note', 'debit_note'] })
  @IsNotEmpty()
  @IsIn(['sales', 'purchase', 'credit_note', 'debit_note'])
  invoiceType: 'sales' | 'purchase' | 'credit_note' | 'debit_note';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  patientId?: string; // string-serialized BigInt

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vendorId?: string; // string-serialized BigInt

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceModule?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceId?: string;

  @ApiProperty({ type: [InvoiceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items: InvoiceItemDto[];
}
