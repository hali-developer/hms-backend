import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBedDto {
  @ApiProperty({ description: 'Room ID' })
  @IsNumberString()
  @IsNotEmpty()
  roomId: string;

  @ApiProperty({ description: 'Bed Number/Identifier', example: 'Bed-201A' })
  @IsString()
  @IsNotEmpty()
  bedNumber: string;

  @ApiPropertyOptional({ description: 'Bed Type', example: 'icu' })
  @IsOptional()
  @IsString()
  bedType?: string;

  @ApiPropertyOptional({
    description: 'Bed Status (available, occupied, maintenance, reserved)',
    example: 'available',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Is Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
