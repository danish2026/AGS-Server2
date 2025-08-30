import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsUUID, IsBoolean } from "class-validator";

export class UpdateUsedCountDto {
  @ApiPropertyOptional({
    description: "Specific part ID to update used count for",
    example: "123e4567-e89b-12d3-a456-426614174000"
  })
  @IsOptional()
  @IsUUID()
  part_id?: string;

  @ApiPropertyOptional({
    description: "Whether to update all parts or just specific part",
    example: true,
    default: false
  })
  @IsOptional()
  @IsBoolean()
  update_all?: boolean;

  @ApiPropertyOptional({
    description: "Whether to recalculate from ASSET_USED_COUNT table",
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  recalculate_from_used_count?: boolean;
} 