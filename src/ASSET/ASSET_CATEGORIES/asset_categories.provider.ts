import { AssetCategories } from "./asset_categories.entity";

export const AssetCategoriesProviders = [
  { provide: "AssetCategoriesRepository", useValue: AssetCategories },
];
