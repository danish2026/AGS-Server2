import { TicketComments } from "./ticket_comments.entity";

export const TicketCommentsProviders = [
  { provide: "TicketCommentsRepository", useValue: TicketComments },
];
