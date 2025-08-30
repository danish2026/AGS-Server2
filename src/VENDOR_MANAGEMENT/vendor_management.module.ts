import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { SharedModule } from "../shared/shared.module";
import { EmployeesModule } from "../EMPLOYEES/employees.module";
import { VendorManagementController } from "./vendor_management.controller";
import { VendorManagementProviders } from "./vendor_management.provider";
import { VendorManagementService } from "./vendor_management.service";

@Module({
  imports: [DatabaseModule, SharedModule, EmployeesModule],
  controllers: [VendorManagementController],
  providers: [VendorManagementService, ...VendorManagementProviders],
  exports: [VendorManagementService],
})
export class VendorManagementModule {} 