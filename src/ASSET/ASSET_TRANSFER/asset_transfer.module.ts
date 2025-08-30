import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetTransferController } from "./asset_transfer.controller";
import { AssetTransferProviders } from "./asset_transfer.provider";
import { AssetTransferService } from "./asset_transfer.service";

@Module({
  imports: [DatabaseModule],
  controllers: [AssetTransferController],
  providers: [AssetTransferService, ...AssetTransferProviders],
  exports: [AssetTransferService],
})
export class AssetTransferModule {}
