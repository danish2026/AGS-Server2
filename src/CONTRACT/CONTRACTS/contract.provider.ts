import { Contract } from "./contract.entity";

export const ContractProviders = [
  { provide: "ContractRepository", useValue: Contract },
];
