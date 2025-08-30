import { VendorManagement } from "./vendor_management.entity";

export const VendorManagementProviders = [
  { provide: "VendorManagementRepository", useValue: VendorManagement },
]; 