import { AssetTransfer } from "./asset_transfer.entity";

export const AssetTransferProviders = [
  { provide: "AssetTransferRepository", useValue: AssetTransfer },
];
