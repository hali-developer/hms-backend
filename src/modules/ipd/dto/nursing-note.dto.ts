import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateNursingNoteDto {
  @ApiPropertyOptional({
    description: 'Note Type (progress, medication, observation, handover)',
    default: 'progress',
  })
  @IsOptional()
  @IsString()
  noteType?: string;

  @ApiProperty({ description: 'Nursing Note Content' })
  @IsString()
  @IsNotEmpty()
  content: string;
}
