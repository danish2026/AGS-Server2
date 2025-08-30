import { ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  IsUUID,
  IsEnum,
  IsNumber,
  IsDateString,
  Min,
} from "class-validator";

export class UpdateAssetPartRequestDto {
  @ApiPropertyOptional({ description: "Asset ID" })
  @IsUUID()
  @IsOptional()
  asset_id?: string;

  @ApiPropertyOptional({ description: "Part ID" })
  @IsUUID()
  @IsOptional()
  part_id?: string;

  @ApiPropertyOptional({ description: "Number of parts requested", example: 1 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  count?: number;

  @ApiPropertyOptional({ description: "Number of parts used", example: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  used_count?: number;

  @ApiPropertyOptional({ 
    enum: ["Replacement", "Maintenance", "Upgrade", "Emergency"],
    description: "Type of request",
    example: "Replacement"
  })
  @IsEnum(["Replacement", "Maintenance", "Upgrade", "Emergency"])
  @IsOptional()
  request_type?: string;

  @ApiPropertyOptional({ description: "Reason for the request" })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiPropertyOptional({ description: "Employee ID who approved the request" })
  @IsUUID()
  @IsOptional()
  approved_by?: string;

  @ApiPropertyOptional({ description: "Employee ID who reported the request" })
  @IsUUID()
  @IsOptional()
  reported_by?: string;

  @ApiPropertyOptional({ 
    description: "Required by date",
    example: "2024-12-31"
  })
  @IsDateString()
  @IsOptional()
  required_by_date?: string;

  @ApiPropertyOptional({ 
    enum: ["Pending", "Approved", "Rejected", "In Progress", "Completed"],
    description: "Status of the request"
  })
  @IsEnum(["Pending", "Approved", "Rejected", "In Progress", "Completed"])
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ description: "Approval notes" })
  @IsString()
  @IsOptional()
  approval_notes?: string;
} 