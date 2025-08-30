import { AssetParts } from './asset_parts.entity';
import { AssetUsedCount } from '../ASSET_USED_COUNT/asset_used_count.entity';
import { AssetPartRequest } from '../ASSET_PART_REQUEST/asset_part_request.entity';

export const AssetPartsProviders = [
  { provide: 'AssetPartsRepository', useValue: AssetParts },
  { provide: 'AssetUsedCountRepository', useValue: AssetUsedCount },
  { provide: 'AssetPartRequestRepository', useValue: AssetPartRequest },
]; 