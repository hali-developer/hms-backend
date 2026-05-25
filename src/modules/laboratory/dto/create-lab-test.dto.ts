import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsNumberString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LabParameterDto {
  @ApiProperty({ description: 'Parameter Name', example: 'Hemoglobin' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Parameter Code', example: 'HB' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Measurement Unit', example: 'g/dL' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({
    description: 'Normal Range for Male patients',
    example: '13.5 - 17.5',
  })
  @IsOptional()
  @IsString()
  normalRangeMale?: string;

  @ApiPropertyOptional({
    description: 'Normal Range for Female patients',
    example: '12.0 - 15.5',
  })
  @IsOptional()
  @IsString()
  normalRangeFemale?: string;

  @ApiPropertyOptional({
    description: 'Normal Range for Children',
    example: '11.0 - 14.5',
  })
  @IsOptional()
  @IsString()
  normalRangeChild?: string;

  @ApiPropertyOptional({
    description: 'Parameter Data Type (numeric, text, option)',
    default: 'numeric',
  })
  @IsOptional()
  @IsString()
  dataType?: string;

  @ApiPropertyOptional({
    description: 'Valid options as JSON array if type is option',
  })
  @IsOptional()
  options?: any;

  @ApiPropertyOptional({ description: 'Sort Order' })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class CreateLabTestDto {
  @ApiProperty({ description: 'Test Name', example: 'Complete Blood Count' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Unique Test Code', example: 'CBC' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Catalog Category ID' })
  @IsOptional()
  @IsNumberString()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'Assigned Department ID' })
  @IsOptional()
  @IsNumberString()
  departmentId?: string;

  @ApiPropertyOptional({
    description: 'Required Sample Type',
    example: 'EDTA Whole Blood',
  })
  @IsOptional()
  @IsString()
  sampleType?: string;

  @ApiProperty({ description: 'Test Base Price', example: 35.0 })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiPropertyOptional({
    description: 'Turnaround Time (in minutes)',
    example: 120,
  })
  @IsOptional()
  @IsNumber()
  turnaroundTime?: number;

  @ApiPropertyOptional({ description: 'Test Description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Pre-test instructions',
    example: 'Fasting not required',
  })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({ description: 'Is Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    type: [LabParameterDto],
    description: 'Detailed parameters for reporting values',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LabParameterDto)
  parameters: LabParameterDto[];
}
export class CreateLabCategoryDto {
  @ApiProperty({ description: 'Category Name', example: 'Hematology' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Unique Category Code', example: 'HEM' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Is Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
