import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID, IsDateString } from 'class-validator';

export class CreateAssetAssignmentDto {
  @ApiProperty({ example: 'uuid', description: 'Asset ID' })
  @IsUUID()
  @IsNotEmpty()
  asset_id: string;

  @ApiProperty({ example: 'uuid', description: 'Assigned To (User ID)' })
  @IsUUID()
  @IsNotEmpty()
  assigned_to: string;

  @ApiProperty({ example: 'uuid', description: 'Department ID' })
  @IsUUID()
  @IsNotEmpty()
  department_id: string;

  @ApiProperty({ example: '2024-06-01T00:00:00.000Z', description: 'Assigned Date (ISO 8601 string)' })
  @IsDateString()
  @IsNotEmpty()
  assigned_date: string;

  @ApiProperty({ example: 'active', description: 'Status' })
  @IsString()
  @IsNotEmpty()
  status: string;
} 