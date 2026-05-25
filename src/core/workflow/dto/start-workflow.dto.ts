import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StartWorkflowDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entityType: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entityId: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  workflowCode: string;
}
