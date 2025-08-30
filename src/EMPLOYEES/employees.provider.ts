import { Employees } from "./employees.entity";

export const EmployeesProviders = [
  { provide: "EmployeesRepository", useValue: Employees },
];
