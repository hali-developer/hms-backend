import { IsArray, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignPermissionsDto {
  @ApiProperty({ type: [String] })
  @IsNotEmpty()
  @IsArray()
  permissionIds: string[]; // string-serialized BigInts
}
