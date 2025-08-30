import { ContractWarranty } from "./contract_warranty.entity";

export const ContractWarrantyProviders = [
  { provide: "ContractWarrantyRepository", useValue: ContractWarranty },
];
