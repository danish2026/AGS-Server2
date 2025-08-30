import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetCategoriesController } from "./asset_categories.controller";
import { AssetCategoriesProviders } from "./asset_categories.provider";
import { AssetCategoriesService } from "./asset_categories.service";

@Module({
  imports: [DatabaseModule],
  controllers: [AssetCategoriesController],
  providers: [AssetCategoriesService, ...AssetCategoriesProviders],
  exports: [AssetCategoriesService],
})
export class AssetCategoriesModule {}
