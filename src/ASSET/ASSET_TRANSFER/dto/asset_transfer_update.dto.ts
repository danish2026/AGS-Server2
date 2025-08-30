import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID } from "class-validator";

export class UpdateAssetTransferDto {
  @ApiPropertyOptional({ example: "uuid" })
  @IsUUID()
  @IsOptional()
  asset_id?: string;

  @ApiPropertyOptional({ example: "Warehouse A" })
  @IsString()
  @IsOptional()
  from_location_id?: string;

  @ApiPropertyOptional({ example: "Warehouse B" })
  @IsString()
  @IsOptional()
  to_location_id?: string;

  @ApiPropertyOptional({ example: "uuid" })
  @IsUUID()
  @IsOptional()
  moved_by?: string;

  @ApiPropertyOptional({ example: "Moved for maintenance" })
  @IsString()
  @IsOptional()
  remarks?: string;
}
