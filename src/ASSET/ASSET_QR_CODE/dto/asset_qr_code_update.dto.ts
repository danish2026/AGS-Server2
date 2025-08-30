import { PartialType } from "@nestjs/swagger";
import { AssetQrCodeCreateDto } from "./asset_qr_code_create.dto";

export class AssetQrCodeUpdateDto extends PartialType(AssetQrCodeCreateDto) {}
