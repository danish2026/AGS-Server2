import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from "sequelize-typescript";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { IssueCategories } from "../ISSUE_CATEGORIES/issue_categories.entity";
import { Priorities } from "../PRIORITIES/priorities.entity";

@Table({ tableName: "TICKETS_ESCALATION_RULES" })
export class EscalationRules extends Model<EscalationRules> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description: string;

  @ForeignKey(() => Priorities)
  @Column({ type: DataType.UUID, allowNull: true })
  priority_id: string;

  @BelongsTo(() => Priorities, "priority_id")
  priority_detail: Priorities;

  @ForeignKey(() => IssueCategories)
  @Column({ type: DataType.UUID, allowNull: true })
  category_id: string;

  @BelongsTo(() => IssueCategories, "category_id")
  category_detail: IssueCategories;

  @Column({ type: DataType.FLOAT, allowNull: false })
  trigger_hours: number;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  escalate_to_user_id: string;

  @BelongsTo(() => Employees)
  escalateToUser: Employees;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  is_active: boolean;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE })
  updated_at: Date;
}
