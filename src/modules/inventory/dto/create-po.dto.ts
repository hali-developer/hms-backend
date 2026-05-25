import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsNumberString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PurchaseOrderItemDto {
  @ApiProperty({ description: 'Item name/description', example: 'N95 Mask' })
  @IsString()
  @IsNotEmpty()
  itemName: string;

  @ApiPropertyOptional({ description: 'Item Code/SKU', example: 'SKU-N95-MSK' })
  @IsOptional()
  @IsString()
  itemCode?: string;

  @ApiProperty({ description: 'Quantity to order', example: 100 })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({ description: 'Unit cost price paid to vendor', example: 1.5 })
  @IsNumber()
  @IsNotEmpty()
  unitPrice: number;

  @ApiPropertyOptional({ description: 'Applied tax amount', default: 0 })
  @IsOptional()
  @IsNumber()
  taxAmount?: number;
}

export class CreatePurchaseOrderDto {
  @ApiProperty({ description: 'Vendor ID' })
  @IsNumberString()
  @IsNotEmpty()
  vendorId: string;

  @ApiPropertyOptional({
    description: 'Expected delivery date',
    example: '2026-06-15',
  })
  @IsOptional()
  @IsString()
  expectedDate?: string;

  @ApiPropertyOptional({ description: 'Order Notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: [PurchaseOrderItemDto],
    description: 'Items to purchase list',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PurchaseOrderItemDto)
  items: PurchaseOrderItemDto[];
}

export class ReceivePOItemDto {
  @ApiProperty({ description: 'Purchase Order Item ID' })
  @IsNumberString()
  @IsNotEmpty()
  itemId: string;

  @ApiProperty({ description: 'Received Quantity', example: 100 })
  @IsNumber()
  @IsNotEmpty()
  receivedQty: number;

  @ApiProperty({ description: 'Warehouse ID to store the stock in' })
  @IsNumberString()
  @IsNotEmpty()
  warehouseId: string;
}

export class ReceivePurchaseOrderDto {
  @ApiProperty({
    type: [ReceivePOItemDto],
    description: 'List of item quantities received',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceivePOItemDto)
  items: ReceivePOItemDto[];
}
