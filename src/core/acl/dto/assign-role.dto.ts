import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AssignRoleDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  roleId: string; // string-serialized BigInt

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string; // string-serialized BigInt
}
