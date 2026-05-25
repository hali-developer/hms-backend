import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDepartmentDto {
  @ApiProperty({ description: 'Department Name', example: 'Cardiology' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Department Unique Code', example: 'CARD' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Parent Department ID' })
  @IsOptional()
  @IsNumberString()
  parentId?: string;

  @ApiPropertyOptional({ description: 'Head of Department User/Employee ID' })
  @IsOptional()
  @IsNumberString()
  headOfDeptId?: string;

  @ApiPropertyOptional({ description: 'Department Description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Is Department Active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
