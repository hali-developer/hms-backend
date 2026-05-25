import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWardDto {
  @ApiProperty({ description: 'Ward Name', example: 'General Ward A' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Ward Code', example: 'GWA' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Floor/Level', example: '2nd Floor' })
  @IsOptional()
  @IsString()
  floor?: string;

  @ApiPropertyOptional({ description: 'Ward Type', example: 'general' })
  @IsOptional()
  @IsString()
  wardType?: string;

  @ApiPropertyOptional({ description: 'Department ID' })
  @IsOptional()
  @IsNumberString()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Is Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
