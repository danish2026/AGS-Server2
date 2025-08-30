import { AssetRetirement } from "./asset_retirement.entity";

export const AssetRetirementProviders = [
  { provide: "AssetRetirementRepository", useValue: AssetRetirement },
];
