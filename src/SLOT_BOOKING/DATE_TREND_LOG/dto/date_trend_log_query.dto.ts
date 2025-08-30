import { IsString, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DateTrendLogQueryDto {
  @ApiProperty({
    description: 'Start date for the trend analysis (YYYY-MM-DD format). Defaults to 30 days ago if not provided.',
    example: '2024-01-01',
    required: false
  })
  @IsOptional()
  @IsString()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
    description: 'End date for the trend analysis (YYYY-MM-DD format). Defaults to today if not provided.',
    example: '2024-01-31',
    required: false
  })
  @IsOptional()
  @IsString()
  @IsDateString()
  endDate?: string;
} 