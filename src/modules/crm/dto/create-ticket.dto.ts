import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTicketDto {
  @ApiProperty({
    description: 'Ticket Subject',
    example: 'Billing discrepancy on invoice #100',
  })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiProperty({ description: 'Detailed description of the issue' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({
    description: 'Priority level (low, medium, high, critical)',
    default: 'medium',
  })
  @IsOptional()
  @IsString()
  priority?: string;

  @ApiPropertyOptional({
    description: 'Ticket Category, e.g. billing, medical, general',
    example: 'billing',
  })
  @IsOptional()
  @IsString()
  category?: string;
}

export class AddCommentDto {
  @ApiProperty({ description: 'Comment text content' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({
    description: 'Is comment internal and hidden from patient',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isInternal?: boolean;
}
