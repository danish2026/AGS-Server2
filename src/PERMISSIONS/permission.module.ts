import { Module } from "@nestjs/common";
import { RolePermissionProviders } from "../ROLE_PERMISSION/role_permission.provider";
import { PermissionController } from "./permission.controller";
import { PermissionProviders } from "./permission.provider";
import { PermissionService } from "./permission.service";

@Module({
  imports: [],
  controllers: [PermissionController],
  providers: [
    PermissionService,
    ...PermissionProviders,
    ...RolePermissionProviders,
  ],
  exports: [PermissionService],
})
export class PermissionModule {}
