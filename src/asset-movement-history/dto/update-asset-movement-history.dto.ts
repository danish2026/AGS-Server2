import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID, IsDateString } from "class-validator";

export class UpdateAssetMovementHistoryDto {
  @ApiPropertyOptional({ example: "uuid" })
  @IsUUID()
  @IsOptional()
  asset_id?: string;

  @ApiPropertyOptional({ example: "Warehouse A" })
  @IsString()
  @IsOptional()
  from_location?: string;

  @ApiPropertyOptional({ example: "Warehouse B" })
  @IsString()
  @IsOptional()
  to_location?: string;

  @ApiPropertyOptional({ example: "uuid" })
  @IsUUID()
  @IsOptional()
  moved_by?: string;

  @ApiPropertyOptional({ example: "2024-06-01T12:00:00Z" })
  @IsDateString()
  @IsOptional()
  movement_date?: Date;

  @ApiPropertyOptional({ example: "Moved for maintenance" })
  @IsString()
  @IsOptional()
  reason?: string;
}
