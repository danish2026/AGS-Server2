import { Assets } from "./assets.entity";

export const AssetsProviders = [
  { provide: "AssetsRepository", useValue: Assets },
];
