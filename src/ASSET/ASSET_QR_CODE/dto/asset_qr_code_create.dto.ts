import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID } from "class-validator";

export class AssetQrCodeCreateDto {
  @ApiProperty({ description: "Asset ID", example: 1 })
  @IsNotEmpty()
  @IsUUID()
  asset_id: string;

  @ApiProperty({
    description: "QR code data (base64 or URL)",
    example: "data:image/png;base64,...",
  })
  @IsNotEmpty()
  @IsString()
  qrCodeData: string;
}
