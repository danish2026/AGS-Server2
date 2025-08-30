import { Module } from "@nestjs/common";
import { AssetMovementHistoryService } from "./asset-movement-history.service";
import { AssetMovementHistoryController } from "./asset-movement-history.controller";
import { AssetMovementHistoryProvider } from "./asset-movement-history.provider";

@Module({
  controllers: [AssetMovementHistoryController],
  providers: [AssetMovementHistoryService, ...AssetMovementHistoryProvider],
  exports: [AssetMovementHistoryService],
})
export class AssetMovementHistoryModule {}
