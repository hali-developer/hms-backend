import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class IssueQueueDto {
  @ApiProperty({
    description: 'Target queue name/department',
    example: 'OPD Consultation Queue',
  })
  @IsString()
  @IsNotEmpty()
  queueName: string;

  @ApiPropertyOptional({ description: 'Patient ID (if registered)' })
  @IsOptional()
  @IsNumberString()
  patientId?: string;
}

export class CallQueueDto {
  @ApiProperty({
    description: 'Service counter name/number',
    example: 'Counter 3',
  })
  @IsString()
  @IsNotEmpty()
  counterId: string;
}
