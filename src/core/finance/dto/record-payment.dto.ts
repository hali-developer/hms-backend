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

export class PaymentAllocationDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  invoiceId: string; // string-serialized BigInt

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  amount: number;
}

export class RecordPaymentDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  paymentDate: string;

  @ApiProperty({ enum: ['receipt', 'payment'] })
  @IsNotEmpty()
  @IsIn(['receipt', 'payment'])
  paymentType: 'receipt' | 'payment';

  @ApiProperty({ enum: ['cash', 'card', 'bank_transfer', 'cheque', 'online'] })
  @IsNotEmpty()
  @IsIn(['cash', 'card', 'bank_transfer', 'cheque', 'online'])
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'cheque' | 'online';

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  amount: number;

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
  reference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [PaymentAllocationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentAllocationDto)
  invoiceAllocations: PaymentAllocationDto[];
}
