import { TicketHistory } from "./ticket_history.entity";

export const ticketHistoryProvider = [
  {
    provide: "TicketHistoryRepository",
    useValue: TicketHistory,
  },
];
