import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsDateString, IsString, IsOptional } from 'class-validator';

export class CreateAssetRetirementDto {
  @ApiProperty({ description: 'Asset ID' })
  @IsUUID()
  asset_id: string;

  @ApiProperty({ description: 'User ID of the person retiring the asset' })
  @IsUUID()
  retired_by: string;

  @ApiProperty({ description: 'Retirement date' })
  @IsDateString()
  date: string;

  @ApiProperty({ description: 'Reason for retirement' })
  @IsString()
  reason: string;

  @ApiProperty({ description: 'Additional notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
} 