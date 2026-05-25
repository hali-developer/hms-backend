import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsNumberString,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RecordMovementDto {
  @ApiProperty({ description: 'Inventory Item ID' })
  @IsNumberString()
  @IsNotEmpty()
  inventoryItemId: string;

  @ApiProperty({
    description: 'Movement Type (in, out, transfer, adjustment)',
    example: 'adjustment',
  })
  @IsString()
  @IsIn(['in', 'out', 'transfer', 'adjustment'])
  @IsNotEmpty()
  movementType: string;

  @ApiProperty({ description: 'Quantity (positive integer)', example: 50 })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiPropertyOptional({ description: 'Reference ID or document number' })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional({ description: 'Source Module referencing this action' })
  @IsOptional()
  @IsString()
  sourceModule?: string;

  @ApiPropertyOptional({ description: 'Source Entity ID' })
  @IsOptional()
  @IsString()
  sourceId?: string;

  @ApiPropertyOptional({ description: 'Movement Description/Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateInventoryItemDto {
  @ApiProperty({ description: 'Warehouse ID' })
  @IsNumberString()
  @IsNotEmpty()
  warehouseId: string;

  @ApiProperty({ description: 'Item Brand/General Name', example: 'N95 Mask' })
  @IsString()
  @IsNotEmpty()
  itemName: string;

  @ApiProperty({ description: 'Unique Item Code/SKU', example: 'SKU-N95-MSK' })
  @IsString()
  @IsNotEmpty()
  itemCode: string;

  @ApiPropertyOptional({
    description: 'Minimum stock level to trigger alerts',
    default: 10,
  })
  @IsOptional()
  @IsNumber()
  reorderLevel?: number;

  @ApiPropertyOptional({
    description: 'Unit of Measure',
    example: 'box of 100',
  })
  @IsOptional()
  @IsString()
  unitOfMeasure?: string;

  @ApiPropertyOptional({ description: 'Cost price per unit', example: 1.5 })
  @IsOptional()
  @IsNumber()
  costPrice?: number;
}
