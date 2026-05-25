import {
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProcessPayrollDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsNumberString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Payroll Month (1-12)', example: 5 })
  @IsNumber()
  @IsNotEmpty()
  payrollMonth: number;

  @ApiProperty({ description: 'Payroll Year', example: 2026 })
  @IsNumber()
  @IsNotEmpty()
  payrollYear: number;

  @ApiPropertyOptional({ description: 'Allowances/Bonuses', default: 0 })
  @IsOptional()
  @IsNumber()
  allowances?: number;

  @ApiPropertyOptional({ description: 'Salary Deductions', default: 0 })
  @IsOptional()
  @IsNumber()
  deductions?: number;

  @ApiPropertyOptional({ description: 'Overtime compensation pay', default: 0 })
  @IsOptional()
  @IsNumber()
  overtimePay?: number;

  @ApiPropertyOptional({ description: 'Income Tax Deduction', default: 0 })
  @IsOptional()
  @IsNumber()
  taxDeduction?: number;
}
