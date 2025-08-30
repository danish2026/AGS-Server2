import { IssueCategories } from "./issue_categories.entity";

export const issueCategoriesProvider = [
  {
    provide: "IssueCategoriesRepository",
    useValue: IssueCategories,
  },
];
