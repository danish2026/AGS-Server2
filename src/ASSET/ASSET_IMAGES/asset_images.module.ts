import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetImagesController } from "./asset_images.controller";
import { AssetImagesService } from "./asset_images.service";
import { assetImagesProviders } from "./asset_images.provider";
import { AssetsModule } from "../ASSETS/assets.module";
import { UsersModule } from "../../USERS/users.module";

@Module({
  imports: [DatabaseModule, AssetsModule, UsersModule],
  controllers: [AssetImagesController],
  providers: [AssetImagesService, ...assetImagesProviders],
  exports: [AssetImagesService, ...assetImagesProviders],
})
export class AssetImagesModule {}
