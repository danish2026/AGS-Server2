import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsDateString, IsString, IsOptional } from 'class-validator';

export class UpdateAssetRetirementDto {
  @ApiProperty({ description: 'Asset ID', required: false })
  @IsUUID()
  @IsOptional()
  asset_id?: string;

  @ApiProperty({ description: 'User ID of the person retiring the asset', required: false })
  @IsUUID()
  @IsOptional()
  retired_by?: string;

  @ApiProperty({ description: 'Retirement date', required: false })
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiProperty({ description: 'Reason for retirement', required: false })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiProperty({ description: 'Additional notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
} 