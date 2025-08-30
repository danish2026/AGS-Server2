import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsOptional } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class AssetQrCodePaginationDto extends PageOptionsDto {
  @ApiProperty({
    description: "Filter by asset ID",
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  assetId?: number;
}
