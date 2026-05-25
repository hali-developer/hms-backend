import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumberString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ParamResultDto {
  @ApiProperty({ description: 'Catalog Parameter ID' })
  @IsNumberString()
  @IsNotEmpty()
  parameterId: string;

  @ApiProperty({ description: 'Parameter Name', example: 'Hemoglobin' })
  @IsString()
  @IsNotEmpty()
  parameterName: string;

  @ApiPropertyOptional({
    description: 'Recorded Value String',
    example: '14.2',
  })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiPropertyOptional({ description: 'Measurement Unit', example: 'g/dL' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({ description: 'Normal Reference Range applied' })
  @IsOptional()
  @IsString()
  normalRange?: string;

  @ApiPropertyOptional({ description: 'Flagged as abnormal' })
  @IsOptional()
  @IsBoolean()
  isAbnormal?: boolean;

  @ApiPropertyOptional({ description: 'Remarks' })
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class RecordLabResultDto {
  @ApiProperty({
    type: [ParamResultDto],
    description: 'Detailed result readings per parameter',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParamResultDto)
  results: ParamResultDto[];
}
