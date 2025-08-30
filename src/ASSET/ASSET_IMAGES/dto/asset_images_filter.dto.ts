import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsOptional, IsString, IsUUID } from "class-validator";

export class AssetImagesFilterDto {
  @ApiPropertyOptional({
    description: "Asset ID to filter images",
    type: "string",
    format: "uuid",
  })
  @IsOptional()
  @IsUUID()
  asset_id?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  urls?: string[];
}
