import { Priorities } from "./priorities.entity";
import { Tickets } from "../TICKET/tickets.entity";

export const prioritiesProvider = [
  {
    provide: "PrioritiesRepository",
    useValue: Priorities,
  },
  {
    provide: "TicketsRepository",
    useValue: Tickets,
  },
];
