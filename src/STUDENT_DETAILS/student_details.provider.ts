import { StudentDetails } from "./student_details.entity";

export const StudentDetailsProviders = [
  { provide: "StudentDetailsRepository", useValue: StudentDetails },
];
