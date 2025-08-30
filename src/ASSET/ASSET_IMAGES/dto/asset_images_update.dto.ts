import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsArray, IsOptional, IsString, IsDateString } from "class-validator";
import { AssetImagesCreateDto } from "./asset_images_create.dto";

export class AssetImagesUpdateDto extends PartialType(AssetImagesCreateDto) {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  urls?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  uploaded_by?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  date?: string;
}
