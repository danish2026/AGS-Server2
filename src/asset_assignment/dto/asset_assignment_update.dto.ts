import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, IsDateString } from 'class-validator';

export class UpdateAssetAssignmentDto {
  @ApiPropertyOptional({ example: 'uuid', description: 'Asset ID' })
  @IsUUID()
  @IsOptional()
  asset_id?: string;

  @ApiPropertyOptional({ example: 'uuid', description: 'Assigned To (User ID)' })
  @IsUUID()
  @IsOptional()
  assigned_to?: string;

  @ApiPropertyOptional({ example: 'uuid', description: 'Department ID' })
  @IsUUID()
  @IsOptional()
  department_id?: string;

  @ApiPropertyOptional({ example: '2024-06-01T00:00:00.000Z', description: 'Assigned Date (ISO 8601 string)' })
  @IsDateString()
  @IsOptional()
  assigned_date?: string;

  @ApiPropertyOptional({ example: 'active', description: 'Status' })
  @IsString()
  @IsOptional()
  status?: string;
} 