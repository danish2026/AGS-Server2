import { VendorPerformance } from "./vendor_performance.entity";

export const VendorPerformanceProviders = [
  { provide: "VendorPerformanceRepository", useValue: VendorPerformance },
];
