import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RecordAttendanceDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsNumberString()
  @IsNotEmpty()
  employeeId: string;

  @ApiPropertyOptional({
    description: 'Check-in time (ISO string)',
    example: '2026-05-25T08:00:00Z',
  })
  @IsOptional()
  @IsString()
  checkIn?: string;

  @ApiPropertyOptional({
    description: 'Check-out time (ISO string)',
    example: '2026-05-25T17:00:00Z',
  })
  @IsOptional()
  @IsString()
  checkOut?: string;

  @ApiPropertyOptional({
    description:
      'Attendance status (present, absent, half_day, on_leave, holiday)',
    default: 'present',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
