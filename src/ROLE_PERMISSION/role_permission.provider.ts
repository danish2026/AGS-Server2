import { RolePermission } from "./role_permission.entity";

export const RolePermissionProviders = [
  { provide: "RolesPermissionRepository", useValue: RolePermission },
];
