import { Tickets } from "./tickets.entity";
import { TicketHistory } from "../TICKET_HISTORY/ticket_history.entity";
import { TicketSlaTracking } from "../TICKET_SLA_TRACKING/ticket_sla_tracking.entity";
import { SlaPolicies } from "../SLA_POLICIES/sla_policies.entity";
import { EscalationRules } from "../ESCALATION_RULES/escalation_rules.entity";
import { TicketWatchers } from "../TICKET_WATCHERS/ticket_watchers";

export const TicketsProviders = [
  { provide: "TicketsRepository", useValue: Tickets },
  { provide: "TicketHistoryRepository", useValue: TicketHistory },
  { provide: "TicketSlaTrackingRepository", useValue: TicketSlaTracking },
  { provide: "SlaPoliciesRepository", useValue: SlaPolicies },
  { provide: "EscalationRulesRepository", useValue: EscalationRules },
  { provide: "TicketWatchersRepository", useValue: TicketWatchers },
];
