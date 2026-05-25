import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLabOrderDto {
  @ApiProperty({ description: 'Patient ID' })
  @IsNumberString()
  @IsNotEmpty()
  patientId: string;

  @ApiPropertyOptional({ description: 'Associated Visit ID' })
  @IsOptional()
  @IsNumberString()
  visitId?: string;

  @ApiPropertyOptional({ description: 'Associated Admission ID' })
  @IsOptional()
  @IsNumberString()
  admissionId?: string;

  @ApiPropertyOptional({
    description: 'Order Priority (normal, urgent, stat)',
    default: 'normal',
  })
  @IsOptional()
  @IsString()
  priority?: string;

  @ApiPropertyOptional({ description: 'Clinical Information/Complaints' })
  @IsOptional()
  @IsString()
  clinicalInfo?: string;

  @ApiProperty({
    type: [String],
    description: 'List of Lab Test Catalog IDs ordered',
    example: ['1', '2'],
  })
  @IsArray()
  @IsString({ each: true })
  testIds: string[];
}
