import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetPartsController } from "./asset_parts.controller";
import { AssetPartsService } from "./asset_parts.service";
import { AssetPartsProviders } from "./asset_parts.provider";
import { AssetsModule } from "../ASSETS/assets.module";
import { UploadModule } from "../../UPLOADS/upload.module";

@Module({
  imports: [DatabaseModule, AssetsModule, UploadModule],
  controllers: [AssetPartsController],
  providers: [AssetPartsService, ...AssetPartsProviders],
  exports: [AssetPartsService, ...AssetPartsProviders],
})
export class AssetPartsModule {}
