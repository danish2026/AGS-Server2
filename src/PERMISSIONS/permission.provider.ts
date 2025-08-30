import { Permission } from "./permission.entity";

export const PermissionProviders = [
  { provide: "PermissionRepository", useValue: Permission },
];
