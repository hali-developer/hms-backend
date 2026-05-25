import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TransitionWorkflowDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  transitionCode: string;
}
