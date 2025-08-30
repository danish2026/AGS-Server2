import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { UsersProviders } from "../../USERS/users.provider";
import { AssetsProviders } from "../ASSETS/assets.provider";
import { AssetRetirementController } from "./asset_retirement.controller";
import { AssetRetirementProviders } from "./asset_retirement.provider";
import { AssetRetirementService } from "./asset_retirement.service";

@Module({
  imports: [DatabaseModule],
  controllers: [AssetRetirementController],
  providers: [
    AssetRetirementService,
    ...AssetRetirementProviders,
    ...AssetsProviders,
    ...UsersProviders,
  ],
  exports: [AssetRetirementService],
})
export class AssetRetirementModule {}
