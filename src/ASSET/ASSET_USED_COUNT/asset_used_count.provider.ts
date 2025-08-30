import { AssetUsedCount } from "./asset_used_count.entity";
import { AssetParts } from "../ASSET_PARTS/asset_parts.entity";
import { AssetPartRequest } from "../ASSET_PART_REQUEST/asset_part_request.entity";

export const AssetUsedCountProviders = [
  {
    provide: "AssetUsedCountRepository",
    useValue: AssetUsedCount,
  },
  {
    provide: "AssetPartsRepository",
    useValue: AssetParts,
  },
  {
    provide: "AssetPartRequestRepository",
    useValue: AssetPartRequest,
  },
]; 