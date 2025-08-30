import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsUUID, IsOptional, IsString, IsEnum } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateAssetHistoryDto {
  @ApiProperty({ description: "Asset ID" })
  @IsUUID()
  asset_id: string;

  @ApiProperty({ description: "Part ID", required: false })
  @IsOptional()
  @IsUUID()
  part_id?: string;

  @ApiProperty({ description: "User ID" })
  @IsUUID()
  user_id: string;

  @ApiProperty({ description: "Action type" })
  @IsString()
  action_type: string;

  @ApiProperty({ description: "Old value", required: false })
  @IsOptional()
  @IsString()
  old_value?: string;

  @ApiProperty({ description: "New value", required: false })
  @IsOptional()
  @IsString()
  new_value?: string;

  @ApiProperty({ description: "Field name", required: false })
  @IsOptional()
  @IsString()
  field_name?: string;

  @ApiProperty({ description: "Comments", required: false })
  @IsOptional()
  @IsString()
  comments?: string;

  @ApiProperty({ description: "Change type", enum: ["asset", "part"] })
  @IsEnum(["asset", "part"])
  change_type: string;
}

export class UpdateAssetHistoryDto extends PartialType(
  CreateAssetHistoryDto
) {}

export class QueryAssetHistoryDto extends PageOptionsDto {
  @ApiProperty({ description: "Asset ID", required: false })
  @IsOptional()
  @IsUUID()
  asset_id?: string;

  @ApiProperty({ description: "Part ID", required: false })
  @IsOptional()
  @IsUUID()
  part_id?: string;

  @ApiProperty({ description: "User ID", required: false })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiProperty({ description: "Action type", required: false })
  @IsOptional()
  @IsString()
  action_type?: string;

  @ApiProperty({ description: "Field name", required: false })
  @IsOptional()
  @IsString()
  field_name?: string;

  @ApiProperty({ description: "Change type", required: false, enum: ["asset", "part"] })
  @IsOptional()
  @IsEnum(["asset", "part"])
  change_type?: string;
}

export class ComprehensiveAssetHistoryDto extends PageOptionsDto {
  @ApiProperty({ description: "Asset ID", required: true })
  @IsUUID()
  asset_id: string;

  @ApiProperty({ description: "Include tickets", required: false, default: true })
  @IsOptional()
  include_tickets?: boolean;

  @ApiProperty({ description: "Include parts", required: false, default: true })
  @IsOptional()
  include_parts?: boolean;

  @ApiProperty({ description: "Include asset history", required: false, default: true })
  @IsOptional()
  include_asset_history?: boolean;

  @ApiProperty({ description: "Date from", required: false })
  @IsOptional()
  @IsString()
  date_from?: string;

  @ApiProperty({ description: "Date to", required: false })
  @IsOptional()
  @IsString()
  date_to?: string;

  @ApiProperty({ 
    description: "Filter tickets by status", 
    required: false, 
    enum: ["open", "in-progress", "resolved", "closed", "Reopened"] 
  })
  @IsOptional()
  @IsEnum(["open", "in-progress", "resolved", "closed", "Reopened"])
  ticket_status?: string;

  @ApiProperty({ 
    description: "Filter tickets by type", 
    required: false, 
    enum: ["Maintenance", "Electrical", "Safety", "Damage", "Others"] 
  })
  @IsOptional()
  @IsEnum(["Maintenance", "Electrical", "Safety", "Damage", "Others"])
  ticket_type?: string;

  @ApiProperty({ 
    description: "Filter parts by status", 
    required: false, 
    enum: ["Active", "Faulty", "Replaced", "Retired"] 
  })
  @IsOptional()
  @IsEnum(["Active", "Faulty", "Replaced", "Retired"])
  part_status?: string;
}

export class DetailedAssetHistoryDto {
  @ApiProperty({ description: "Asset ID", required: true })
  @IsUUID()
  asset_id: string;

  @ApiProperty({ description: "Include maintenance history", required: false, default: true })
  @IsOptional()
  include_maintenance_history?: boolean;

  @ApiProperty({ description: "Include additional info", required: false, default: true })
  @IsOptional()
  include_additional_info?: boolean;
} 