import { IsUUID, IsNumber, IsEnum, IsDateString, IsOptional, IsString, Min, Max } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateAssetUsedCountDto {
  @ApiPropertyOptional({
    description: "The unique identifier of the asset part request that this usage is associated with",
    example: "123e4567-e89b-12d3-a456-426614174002",
    type: String,
  })
  @IsOptional()
  @IsUUID("4", { message: "Request ID must be a valid UUID" })
  request_id?: string;

  @ApiProperty({
    description: "The number of times the asset or part has been used",
    example: 5,
    minimum: 1,
    maximum: 1000,
    type: Number,
  })
  @IsNumber({}, { message: "Used count must be a number" })
  @Min(1, { message: "Used count must be greater than 0" })
  @Max(1000, { message: "Used count cannot exceed 1000" })
  used_count: number;

  @ApiProperty({
    description: "The type of count being tracked",
    enum: ["Asset", "Part"],
    example: "Part",
    type: String,
  })
  @IsEnum(["Asset", "Part"], { message: "Count type must be either 'Asset' or 'Part'" })
  count_type: string;

  @ApiProperty({
    description: "The date when the asset or part was last used",
    example: "2024-02-08T10:30:00.000Z",
    type: String,
  })
  @IsDateString({}, { message: "Last used date must be a valid date string" })
  last_used_date: string;

  @ApiPropertyOptional({
    description: "Additional notes about the usage",
    example: "Parts used for maintenance work on equipment",
    type: String,
  })
  @IsOptional()
  @IsString({ message: "Usage notes must be a string" })
  usage_notes?: string;

  @ApiPropertyOptional({
    description: "The current status of the asset or part usage",
    enum: ["Active", "Inactive", "Depleted"],
    example: "Active",
    default: "Active",
    type: String,
  })
  @IsOptional()
  @IsEnum(["Active", "Inactive", "Depleted"], { 
    message: "Status must be one of: Active, Inactive, Depleted" 
  })
  status?: string;
} 