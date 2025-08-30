import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsEnum, IsUUID } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class AssetPartRequestPaginationDto extends PageOptionsDto {
  @ApiPropertyOptional({ description: "Search by reason" })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({ 
    enum: ["Replacement", "Maintenance", "Upgrade", "Emergency"],
    description: "Filter by request type"
  })
  @IsEnum(["Replacement", "Maintenance", "Upgrade", "Emergency"])
  @IsOptional()
  request_type?: string;

  @ApiPropertyOptional({ 
    enum: ["Pending", "Approved", "Rejected", "In Progress", "Completed"],
    description: "Filter by status"
  })
  @IsEnum(["Pending", "Approved", "Rejected", "In Progress", "Completed"])
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ description: "Filter by asset ID" })
  @IsUUID()
  @IsOptional()
  asset_id?: string;

  @ApiPropertyOptional({ description: "Filter by part ID" })
  @IsUUID()
  @IsOptional()
  part_id?: string;

  @ApiPropertyOptional({ description: "Filter by reported by employee ID" })
  @IsUUID()
  @IsOptional()
  reported_by?: string;

  @ApiPropertyOptional({ description: "Filter by approved by employee ID" })
  @IsUUID()
  @IsOptional()
  approved_by?: string;
} 