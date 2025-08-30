import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { TicketCommentsProviders } from "./ticket_comments.provider";
import { TicketCommentsController } from "./ticket_comments.controller";
import { TicketCommentsService } from "./ticket_comments.service";

@Module({
  imports: [DatabaseModule],
  controllers: [TicketCommentsController],
  providers: [TicketCommentsService, ...TicketCommentsProviders],
  exports: [TicketCommentsService],
})
export class TicketCommentsModule {}
