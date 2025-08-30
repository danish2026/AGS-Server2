import { SlaPolicies } from "./sla_policies.entity";

export const slaPoliciesProvider = [
  {
    provide: "SlaPoliciesRepository",
    useValue: SlaPolicies,
  },
];
