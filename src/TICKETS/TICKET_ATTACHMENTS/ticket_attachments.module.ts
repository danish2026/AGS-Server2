import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { TicketAttachmentsProviders } from "./ticket_attachments.provider";
import { TicketAttachmentsService } from "./ticket_attachments.service";
import { TicketAttachmentsController } from "./ticket_attachments.controller";

@Module({
  imports: [DatabaseModule],
  controllers: [TicketAttachmentsController],
  providers: [TicketAttachmentsService, ...TicketAttachmentsProviders],
  exports: [TicketAttachmentsService],
})
export class TicketAttachmentsModule {}
