import { Vendor } from "./vendors.entity";

export const VendorsProviders = [
  { provide: "VendorRepository", useValue: Vendor },
];
