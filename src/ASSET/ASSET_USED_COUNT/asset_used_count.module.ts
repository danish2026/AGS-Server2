import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetUsedCountController } from "./asset_used_count.controller";
import { AssetUsedCountService } from "./asset_used_count.service";
import { AssetUsedCountProviders } from "./asset_used_count.provider";
import { UsersModule } from "../../USERS/users.module";

@Module({
  imports: [DatabaseModule, UsersModule],
  controllers: [AssetUsedCountController],
  providers: [AssetUsedCountService, ...AssetUsedCountProviders],
  exports: [AssetUsedCountService],
})
export class AssetUsedCountModule {} 