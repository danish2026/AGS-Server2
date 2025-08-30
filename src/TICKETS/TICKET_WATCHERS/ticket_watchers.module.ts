import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { TicketWatchersController } from "./ticket_watchers.controller";
import { ticketWatchersProvider } from "./ticket_watchers.provider";
import { TicketWatchersService } from "./ticket_watchers.service";

@Module({
  imports: [DatabaseModule],
  controllers: [TicketWatchersController],
  providers: [TicketWatchersService, ...ticketWatchersProvider],
  exports: [TicketWatchersService],
})
export class TicketWatchersModule {}
