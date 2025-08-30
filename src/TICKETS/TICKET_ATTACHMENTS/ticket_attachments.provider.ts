import { TicketAttachments } from "./ticket_attachments.entity";

export const TicketAttachmentsProviders = [
  { provide: "TicketAttachmentsRepository", useValue: TicketAttachments },
];
