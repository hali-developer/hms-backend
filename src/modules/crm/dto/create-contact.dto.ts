import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateContactDto {
  @ApiProperty({ description: 'Contact First Name', example: 'Jack' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ description: 'Contact Last Name', example: 'Rider' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiPropertyOptional({ description: 'Contact Email' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ description: 'Contact Phone Number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Contact Company Name' })
  @IsOptional()
  @IsString()
  company?: string;

  @ApiPropertyOptional({
    description: 'Contact Source (walk_in, referral, website, campaign, etc.)',
    example: 'website',
  })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiPropertyOptional({
    description: 'Contact Status (new, contacted, qualified, converted, lost)',
    default: 'new',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class RecordActivityDto {
  @ApiProperty({
    description: 'CRM Activity Type (call, email, meeting, note, follow_up)',
    example: 'call',
  })
  @IsString()
  @IsNotEmpty()
  activityType: string;

  @ApiProperty({ description: 'Subject of action', example: 'Follow up call' })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiPropertyOptional({ description: 'Details description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Scheduled Time (ISO string)',
    example: '2026-05-26T10:00:00Z',
  })
  @IsOptional()
  @IsString()
  scheduledAt?: string;
}
