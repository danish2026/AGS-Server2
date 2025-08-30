import { ApiProperty } from "@nestjs/swagger";
import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsDateString,
  IsArray,
  ArrayNotEmpty,
} from "class-validator";

export class AssetImagesCreateDto {
  @ApiProperty({ description: "Asset ID", type: "string", format: "uuid" })
  @IsUUID()
  asset_id: string;

  @ApiProperty({ description: "Uploader (user name or ID)" })
  @IsString()
  @IsNotEmpty()
  uploaded_by: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  urls: string[];
}
