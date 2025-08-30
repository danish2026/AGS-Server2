import { EscalationRules } from "./escalation_rules.entity";

export const escalationRulesProvider = [
  {
    provide: "EscalationRulesRepository",
    useValue: EscalationRules,
  },
];
