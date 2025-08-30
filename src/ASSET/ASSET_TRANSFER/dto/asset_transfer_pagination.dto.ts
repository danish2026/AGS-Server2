import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class AssetTransferPaginationDto extends PageOptionsDto {
  @ApiProperty({ required: false, description: "Filter by asset ID" })
  @IsOptional()
  @IsString()
  asset_id?: string;

  @ApiProperty({ required: false, description: "Filter by source location" })
  @IsOptional()
  @IsString()
  from_location_id?: string;

  @ApiProperty({
    required: false,
    description: "Filter by destination location",
  })
  @IsOptional()
  @IsString()
  to_location_id?: string;

  @ApiProperty({
    required: false,
    description: "Filter by user who moved the asset",
  })
  @IsOptional()
  @IsString()
  moved_by?: string;
}
