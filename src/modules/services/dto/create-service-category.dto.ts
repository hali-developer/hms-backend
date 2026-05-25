import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateServiceCategoryDto {
  @ApiProperty({ description: 'Category Name', example: 'Lab Investigations' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Category Code', example: 'LAB' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Parent Category ID' })
  @IsOptional()
  @IsNumberString()
  parentId?: string;

  @ApiPropertyOptional({ description: 'Is Category Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
