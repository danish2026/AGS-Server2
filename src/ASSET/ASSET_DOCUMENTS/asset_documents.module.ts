import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetDocumentsController } from "./asset_documents.controller";
import { AssetDocumentsService } from "./asset_documents.service";
import { AssetDocumentsProviders } from "./asset_documents.provider";
import { AssetsProviders } from "../ASSETS/assets.provider";

@Module({
  imports: [DatabaseModule],
  controllers: [AssetDocumentsController],
  providers: [
    AssetDocumentsService,
    ...AssetDocumentsProviders,
    ...AssetsProviders,
  ],
  exports: [AssetDocumentsService],
})
export class AssetDocumentsModule {}
