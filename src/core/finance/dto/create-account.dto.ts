import { IsNotEmpty, IsString, IsIn, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAccountDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ enum: ['asset', 'liability', 'equity', 'revenue', 'expense'] })
  @IsNotEmpty()
  @IsIn(['asset', 'liability', 'equity', 'revenue', 'expense'])
  accountType: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accountGroup?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parentId?: string; // string-serialized BigInt
}
