import { AssetPartRequest } from "./asset_part_request.entity";
import { AssetUsedCount } from "../ASSET_USED_COUNT/asset_used_count.entity";

export const AssetPartRequestProviders = [
  {
    provide: "AssetPartRequestRepository",
    useValue: AssetPartRequest,
  },
  {
    provide: "AssetUsedCountRepository",
    useValue: AssetUsedCount,
  },
]; 