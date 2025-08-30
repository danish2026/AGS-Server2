import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsNotEmpty } from "class-validator";

export class AssetPartImageUploadDto {
  @ApiProperty({ description: "Asset part ID to upload image for" })
  @IsUUID()
  @IsNotEmpty()
  part_id: string;
} 