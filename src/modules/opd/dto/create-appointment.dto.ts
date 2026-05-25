import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsNumberString,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAppointmentDto {
  @ApiProperty({ description: 'Patient ID' })
  @IsNumberString()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty({ description: 'Doctor ID' })
  @IsNumberString()
  @IsNotEmpty()
  doctorId: string;

  @ApiProperty({
    description: 'Appointment Date',
    example: '2026-06-01T10:00:00Z',
  })
  @IsDateString()
  @IsNotEmpty()
  appointmentDate: string;

  @ApiProperty({ description: 'Start Time (HH:MM)', example: '10:00' })
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @ApiPropertyOptional({ description: 'End Time (HH:MM)', example: '10:30' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({
    description:
      'Appointment Type (consultation, follow_up, emergency, telemedicine)',
    default: 'consultation',
  })
  @IsOptional()
  @IsString()
  appointmentType?: string;

  @ApiPropertyOptional({ description: 'Token/Queue Number' })
  @IsOptional()
  @IsNumber()
  tokenNumber?: number;

  @ApiPropertyOptional({ description: 'Reason for visit' })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Custom Consultation Fee' })
  @IsOptional()
  @IsNumber()
  consultationFee?: number;
}
