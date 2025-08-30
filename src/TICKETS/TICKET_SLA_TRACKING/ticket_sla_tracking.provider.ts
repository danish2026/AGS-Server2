import { TicketSlaTracking } from "./ticket_sla_tracking.entity";

export const ticketSlaTrackingProvider = [
  {
    provide: "TicketSlaTrackingRepository",
    useValue: TicketSlaTracking,
  },
];
