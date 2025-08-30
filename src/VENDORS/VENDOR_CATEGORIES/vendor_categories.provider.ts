import { VendorCategories } from "./vendor_categories.entity";

export const VendorCategoriesProviders = [
  { provide: "VendorCategoriesRepository", useValue: VendorCategories },
]; 