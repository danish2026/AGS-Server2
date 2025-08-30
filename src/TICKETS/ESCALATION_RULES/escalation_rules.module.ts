import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { EscalationRulesController } from "./escalation_rules.controller";
import { escalationRulesProvider } from "./escalation_rules.provider";
import { EscalationRulesService } from "./escalation_rules.service";

@Module({
  imports: [DatabaseModule],
  controllers: [EscalationRulesController],
  providers: [EscalationRulesService, ...escalationRulesProvider],
  exports: [EscalationRulesService],
})
export class EscalationRulesModule {}
