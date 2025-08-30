import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetQrCodeController } from "./asset_qr_code.controller";
import { AssetQrCodeService } from "./asset_qr_code.service";
import { AssetQrCodeProviders } from "./asset_qr_code.provider";

@Module({
  imports: [DatabaseModule],
  controllers: [AssetQrCodeController],
  providers: [AssetQrCodeService, ...AssetQrCodeProviders],
  exports: [AssetQrCodeService],
})
export class AssetQrCodeModule {}
