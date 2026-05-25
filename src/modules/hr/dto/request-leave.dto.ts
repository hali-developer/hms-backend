import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RequestLeaveDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsNumberString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({
    description:
      'Leave Type (sick, casual, annual, maternity, paternity, unpaid)',
    example: 'sick',
  })
  @IsString()
  @IsNotEmpty()
  leaveType: string;

  @ApiProperty({ description: 'Start Date of Leave', example: '2026-06-01' })
  @IsString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({ description: 'End Date of Leave', example: '2026-06-03' })
  @IsString()
  @IsNotEmpty()
  endDate: string;

  @ApiPropertyOptional({ description: 'Reason for leave request' })
  @IsOptional()
  @IsString()
  reason?: string;
}
