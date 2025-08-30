import { DatabaseModule } from "../database/database.module";
import { Module } from "@nestjs/common";
import { RolesProviders } from "./roles.provider";
import { RoleService } from "./roles.service";
import { RoleController } from "./roles.controller";
import { RolePermissionProviders } from "../ROLE_PERMISSION/role_permission.provider";

@Module({
  imports: [],
  controllers: [RoleController],
  providers: [RoleService, ...RolesProviders, ...RolePermissionProviders],
  exports: [RoleService],
})
export class RolesModule {}
