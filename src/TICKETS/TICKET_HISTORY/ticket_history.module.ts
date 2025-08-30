import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { TicketHistoryController } from "./ticket_history.controller";
import { ticketHistoryProvider } from "./ticket_history.provider";
import { TicketHistoryService } from "./ticket_history.service";

@Module({
  imports: [DatabaseModule],
  controllers: [TicketHistoryController],
  providers: [TicketHistoryService, ...ticketHistoryProvider],
  exports: [TicketHistoryService],
})
export class TicketHistoryModule {}
