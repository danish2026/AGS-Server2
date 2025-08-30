import { TicketWatchers } from "./ticket_watchers";

export const ticketWatchersProvider = [
  {
    provide: "TicketWatchersRepository",
    useValue: TicketWatchers,
  },
];
