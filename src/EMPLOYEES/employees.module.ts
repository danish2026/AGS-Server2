import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { EmployeesController } from "./employees.controller";
import { EmployeesService } from "./employees.service";
import { EmployeesProviders } from "./employees.provider";
import { UsersProviders } from "../USERS/users.provider";
import { RolesProviders } from "../ROLES/roles.provider";
import { UsersModule } from "../USERS/users.module";

@Module({
  imports: [DatabaseModule, UsersModule],
  controllers: [EmployeesController],
  providers: [
    EmployeesService,
    ...EmployeesProviders,
    ...UsersProviders,
    ...RolesProviders,
  ],
  exports: [EmployeesService],
})
export class EmployeesModule {}
