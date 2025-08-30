import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { AssetAssignmentController } from "./asset_assignment.controller";
import { AssetAssignmentService } from "./asset_assignment.service";
import { AssetAssignmentProviders } from "./asset_assignment.provider";
import { AssetsProviders } from "../ASSET/ASSETS/assets.provider";
import { UsersProviders } from "../USERS/users.provider";
import { DepartmentProviders } from "../department/department.provider";

@Module({
  imports: [DatabaseModule],
  controllers: [AssetAssignmentController],
  providers: [
    AssetAssignmentService,
    ...AssetAssignmentProviders,
    ...AssetsProviders,
    ...UsersProviders,
    ...DepartmentProviders,
  ],
  exports: [AssetAssignmentService],
})
export class AssetAssignmentModule {}
