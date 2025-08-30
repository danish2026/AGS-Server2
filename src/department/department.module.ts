import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { DepartmentController } from "./department.controller";
import { DepartmentService } from "./department.service";
import { DepartmentProviders } from "./department.provider";
import { UsersProviders } from "../USERS/users.provider";

@Module({
  imports: [DatabaseModule],
  controllers: [DepartmentController],
  providers: [DepartmentService, ...DepartmentProviders, ...UsersProviders],
  exports: [DepartmentService],
})
export class DepartmentModule {}
