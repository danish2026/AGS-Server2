import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetsController } from "./assets.controller";
import { AssetsProviders } from "./assets.provider";
import { AssetsService } from "./assets.service";
import { AssetQrCodeModule } from "../ASSET_QR_CODE/asset_qr_code.module";

@Module({
  imports: [DatabaseModule, AssetQrCodeModule],
  controllers: [AssetsController],
  providers: [AssetsService, ...AssetsProviders],
  exports: [AssetsService, ...AssetsProviders],
})
export class AssetsModule {}
