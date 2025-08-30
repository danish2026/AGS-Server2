import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class AssetDocumentsPaginationDto extends PageOptionsDto {
  @ApiProperty({ required: false, description: "Filter by document type" })
  @IsOptional()
  @IsString()
  doc_type?: string;

  @ApiProperty({ required: false, description: "Filter by asset ID" })
  @IsOptional()
  @IsString()
  asset_id?: string;
}
