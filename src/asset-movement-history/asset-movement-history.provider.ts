import { AssetMovementHistory } from "./asset-movement-history.entity";

export const AssetMovementHistoryProvider = [
  {
    provide: "ASSET_MOVEMENT_HISTORY_REPOSITORY",
    useValue: AssetMovementHistory,
  },
];
