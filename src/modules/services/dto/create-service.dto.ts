import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumberString,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateServiceDto {
  @ApiProperty({
    description: 'Service Name',
    example: 'Complete Blood Count (CBC)',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Service Code', example: 'SVC-CBC' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Category ID' })
  @IsOptional()
  @IsNumberString()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'Department ID' })
  @IsOptional()
  @IsNumberString()
  departmentId?: string;

  @ApiProperty({ description: 'Service Base Price', example: 45.0 })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiPropertyOptional({ description: 'Tax Rate ID' })
  @IsOptional()
  @IsNumberString()
  taxRateId?: string;

  @ApiPropertyOptional({ description: 'Is Service Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Service Description' })
  @IsOptional()
  @IsString()
  description?: string;
}
