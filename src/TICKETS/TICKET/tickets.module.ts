import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { TicketsProviders } from "./tickets.provider";
import { TicketsService } from "./tickets.service";
import { TicketsController } from "./tickets.controller";
import { TicketGateway } from "./ticket.gateway";
import { AreaModule } from "../../AREA/AREAS/area.module";

@Module({
  imports: [DatabaseModule, AreaModule],
  controllers: [TicketsController],
  providers: [TicketsService, TicketGateway, ...TicketsProviders],
  exports: [TicketsService, TicketGateway],
})
export class TicketsModule {}
