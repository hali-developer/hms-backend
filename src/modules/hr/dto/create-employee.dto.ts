import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsNumberString,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty({ description: 'Unique Employee Code/ID', example: 'EMP1001' })
  @IsString()
  @IsNotEmpty()
  employeeCode: string;

  @ApiProperty({ description: 'First Name', example: 'Jane' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ description: 'Last Name', example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiPropertyOptional({ description: 'Email address' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ description: 'Phone number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Department ID' })
  @IsOptional()
  @IsNumberString()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Designation ID' })
  @IsOptional()
  @IsNumberString()
  designationId?: string;

  @ApiPropertyOptional({
    description: 'Date of Joining',
    example: '2026-01-01',
  })
  @IsOptional()
  @IsString()
  dateOfJoining?: string;

  @ApiPropertyOptional({ description: 'Base Salary', example: 5000.0 })
  @IsOptional()
  @IsNumber()
  salary?: number;

  @ApiPropertyOptional({
    description: 'Employment Type (full_time, part_time, contract, intern)',
    default: 'full_time',
  })
  @IsOptional()
  @IsString()
  employmentType?: string;
}

export class CreateDesignationDto {
  @ApiProperty({
    description: 'Designation name',
    example: 'Senior Staff Nurse',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Unique designation code', example: 'DES-SRN' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({
    description: 'Hierarchy level (higher is more senior)',
    default: 1,
  })
  @IsOptional()
  @IsNumber()
  level?: number;
}
