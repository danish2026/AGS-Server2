import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PageOptionsDto } from '../../shared/dto/Page-Options-Dto';

export class AssetAssignmentPaginationDto extends PageOptionsDto {
  @ApiProperty({ required: false, description: 'Filter by asset ID' })
  @IsOptional()
  @IsString()
  asset_id?: string;

  @ApiProperty({ required: false, description: 'Filter by assigned user ID' })
  @IsOptional()
  @IsString()
  assigned_to?: string;

  @ApiProperty({ required: false, description: 'Filter by department ID' })
  @IsOptional()
  @IsString()
  department_id?: string;

  @ApiProperty({ required: false, description: 'Filter by status' })
  @IsOptional()
  @IsString()
  status?: string;
} 