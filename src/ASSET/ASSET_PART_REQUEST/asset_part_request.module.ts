import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { AssetPartRequestController } from "./asset_part_request.controller";
import { AssetPartRequestService } from "./asset_part_request.service";
import { AssetPartRequestProviders } from "./asset_part_request.provider";
import { AssetUsedCountModule } from "../ASSET_USED_COUNT/asset_used_count.module";

@Module({
  imports: [DatabaseModule, AssetUsedCountModule],
  controllers: [AssetPartRequestController],
  providers: [AssetPartRequestService, ...AssetPartRequestProviders],
  exports: [AssetPartRequestService, ...AssetPartRequestProviders],
})
export class AssetPartRequestModule {} 