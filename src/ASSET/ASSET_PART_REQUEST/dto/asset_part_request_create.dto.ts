import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsDate,
  IsEnum,
  IsNumber,
  IsDateString,
  Min,
} from "class-validator";

export class CreateAssetPartRequestDto {
  @ApiProperty({ description: "Asset ID" })
  @IsUUID()
  @IsNotEmpty()
  asset_id: string;

  @ApiProperty({ description: "Part ID" })
  @IsUUID()
  @IsNotEmpty()
  part_id: string;

  @ApiProperty({ description: "Number of parts requested", example: 1 })
  @IsNumber()
  @Min(1)
  count: number;

  @ApiProperty({ description: "Number of parts used", example: 0 })
  @IsNumber()
  @Min(0)
  used_count: number;

  @ApiProperty({ 
    enum: ["Replacement", "Maintenance", "Upgrade", "Emergency"],
    description: "Type of request",
    example: "Replacement"
  })
  @IsEnum(["Replacement", "Maintenance", "Upgrade", "Emergency"])
  request_type: string;

  @ApiProperty({ description: "Reason for the request" })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiPropertyOptional({ description: "Employee ID who approved the request" })
  @IsUUID()
  @IsOptional()
  approved_by?: string;

  @ApiProperty({ description: "Employee ID who reported the request" })
  @IsUUID()
  @IsNotEmpty()
  reported_by: string;

  @ApiProperty({ 
    description: "Required by date",
    example: "2024-12-31"
  })
  @IsDateString()
  required_by_date: string;
} 