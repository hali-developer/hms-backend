import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumberString,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRoomDto {
  @ApiProperty({ description: 'Ward ID' })
  @IsNumberString()
  @IsNotEmpty()
  wardId: string;

  @ApiProperty({ description: 'Room Number', example: 'Room-201' })
  @IsString()
  @IsNotEmpty()
  roomNumber: string;

  @ApiPropertyOptional({ description: 'Room Type', example: 'single' })
  @IsOptional()
  @IsString()
  roomType?: string;

  @ApiPropertyOptional({ description: 'Floor/Level', example: '2nd Floor' })
  @IsOptional()
  @IsString()
  floor?: string;

  @ApiPropertyOptional({
    description: 'Daily Room Charge Rate',
    example: 250.0,
  })
  @IsOptional()
  @IsNumber()
  dailyRate?: number;

  @ApiPropertyOptional({ description: 'Is Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
