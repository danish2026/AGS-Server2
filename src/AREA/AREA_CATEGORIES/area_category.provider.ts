import { AreaCategory } from "./area_category.entity";

export const AreaCategoryProvider = [
  {
    provide: "AREA_CATEGORY_REPOSITORY",
    useValue: AreaCategory,
  },
];
