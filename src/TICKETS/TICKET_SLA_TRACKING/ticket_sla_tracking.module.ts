import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { TicketSlaTrackingController } from "./ticket_sla_tracking.controller";
import { ticketSlaTrackingProvider } from "./ticket_sla_tracking.provider";
import { TicketSlaTrackingService } from "./ticket_sla_tracking.service";

@Module({
  imports: [DatabaseModule],
  controllers: [TicketSlaTrackingController],
  providers: [TicketSlaTrackingService, ...ticketSlaTrackingProvider],
  exports: [TicketSlaTrackingService],
})
export class TicketSlaTrackingModule {}
