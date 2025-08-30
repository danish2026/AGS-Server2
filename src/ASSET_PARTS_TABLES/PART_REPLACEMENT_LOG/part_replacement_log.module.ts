import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { PartReplacementLogController } from "./part_replacement_log.controller";
import { PartReplacementLogService } from "./part_replacement_log.service";
import { PartReplacementLogProviders } from "./part_replacement_log.provider";

@Module({
  imports: [DatabaseModule],
  controllers: [PartReplacementLogController],
  providers: [PartReplacementLogService, ...PartReplacementLogProviders],
  exports: [PartReplacementLogService],
})
export class PartReplacementLogModule {} 