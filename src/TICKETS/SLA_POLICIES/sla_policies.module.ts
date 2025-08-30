import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { SlaPoliciesController } from "./sla_policies.controller";
import { slaPoliciesProvider } from "./sla_policies.provider";
import { SlaPoliciesService } from "./sla_policies.service";

@Module({
  imports: [DatabaseModule],
  controllers: [SlaPoliciesController],
  providers: [SlaPoliciesService, ...slaPoliciesProvider],
  exports: [SlaPoliciesService],
})
export class SlaPoliciesModule {}
