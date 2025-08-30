import { Module } from "@nestjs/common";
import { AssetHistoryController } from "./asset_history.controller";
import { AssetHistoryService } from "./asset_history.service";
import { AssetHistoryProviders } from "./asset_history.provider";

@Module({
  controllers: [AssetHistoryController],
  providers: [AssetHistoryService, ...AssetHistoryProviders],
  exports: [AssetHistoryService],
})
export class AssetHistoryModule {} 