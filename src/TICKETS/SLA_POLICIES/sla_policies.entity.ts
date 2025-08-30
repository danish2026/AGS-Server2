import {
  Table,
  Model,
  Column,
  DataType,
  PrimaryKey,
  Default,
  ForeignKey,
  CreatedAt,
  UpdatedAt,
  BelongsTo,
} from "sequelize-typescript";
import { Priorities } from "../PRIORITIES/priorities.entity";
import { IssueCategories } from "../ISSUE_CATEGORIES/issue_categories.entity";

@Table({ tableName: "TICKETS_SLA_POLICIES" })
export class SlaPolicies extends Model<SlaPolicies> {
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
  response_time_hours: number;

  @Column({ type: DataType.FLOAT, allowNull: false })
  resolution_time_hours: number;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  is_active: boolean;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE })
  updated_at: Date;
}
