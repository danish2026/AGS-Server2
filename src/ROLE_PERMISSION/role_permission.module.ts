import { Module } from "@nestjs/common";
import { PermissionProviders } from "../PERMISSIONS/permission.provider";
import { RolesProviders } from "../ROLES/roles.provider";
import { RolePermissionController } from "./role_permission.controller";
import { RolePermissionProviders } from "./role_permission.provider";
import { RolePermissionService } from "./role_permission.service";

@Module({
  imports: [],
  controllers: [RolePermissionController],
  providers: [
    RolePermissionService,
    ...RolePermissionProviders,
    ...RolesProviders,
    ...PermissionProviders,
  ],
  exports: [RolePermissionService],
})
export class RolePermissionModule {}
