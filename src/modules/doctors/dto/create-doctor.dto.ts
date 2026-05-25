import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  IsBoolean,
  IsNumberString,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDoctorDto {
  @ApiPropertyOptional({
    description: 'User account ID associated with this doctor',
  })
  @IsOptional()
  @IsNumberString()
  userId?: string;

  @ApiPropertyOptional({
    description: 'Employee record ID associated with this doctor',
  })
  @IsOptional()
  @IsNumberString()
  employeeId?: string;

  @ApiProperty({ description: 'First Name', example: 'Jane' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ description: 'Last Name', example: 'Smith' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiPropertyOptional({
    description: 'Doctor Specialization',
    example: 'Cardiology',
  })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiPropertyOptional({
    description: 'Doctor Qualification',
    example: 'MD, PhD',
  })
  @IsOptional()
  @IsString()
  qualification?: string;

  @ApiPropertyOptional({
    description: 'Medical License Number',
    example: 'LIC123456',
  })
  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @ApiPropertyOptional({ description: 'Department ID' })
  @IsOptional()
  @IsNumberString()
  departmentId?: string;

  @ApiPropertyOptional({
    description: 'Email Address',
    example: 'jane.smith@hospital.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Phone Number', example: '+15559876543' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Consultation Fee', example: 150 })
  @IsOptional()
  @IsNumber()
  consultationFee?: number;

  @ApiPropertyOptional({
    description: 'Follow-up consultation fee',
    example: 75,
  })
  @IsOptional()
  @IsNumber()
  followUpFee?: number;

  @ApiPropertyOptional({
    description: 'Weekly availability/schedule config as JSON',
  })
  @IsOptional()
  scheduleConfig?: any;

  @ApiPropertyOptional({ description: 'Is Doctor Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Profile Photo URL' })
  @IsOptional()
  @IsString()
  photoUrl?: string;
}
