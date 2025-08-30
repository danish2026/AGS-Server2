import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { PartMaintenanceLogController } from "./part_maintenance_log.controller";
import { PartMaintenanceLogService } from "./part_maintenance_log.service";
import { PartMaintenanceLogProviders } from "./part_maintenance_log.provider";

@Module({
  imports: [DatabaseModule],
  controllers: [PartMaintenanceLogController],
  providers: [PartMaintenanceLogService, ...PartMaintenanceLogProviders],
  exports: [PartMaintenanceLogService],
})
export class PartMaintenanceLogModule {} 