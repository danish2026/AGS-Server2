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
import { Area } from "../../AREA/AREAS/area.entity";
import { Assets } from "../../ASSET/ASSETS/assets.entity";
import { AssetParts } from "../../ASSET/ASSET_PARTS/asset_parts.entity";
import { IssueCategories } from "../ISSUE_CATEGORIES/issue_categories.entity";
import { Priorities } from "../PRIORITIES/priorities.entity";
import { SlaPolicies } from "../SLA_POLICIES/sla_policies.entity";

export enum TicketTypeEnum {
  MAINTENANCE = "Maintenance",
  ELECTRICAL = "Electrical",
  SAFETY = "Safety",
  DAMAGE = "Damage",
  OTHERS = "Others",
}

export enum TicketStatusEnum {
  OPEN = "open",
  IN_PROGRESS = "in-progress",
  RESOLVED = "resolved",
  CLOSED = "closed",
  REOPENED = "Reopened",
}

export enum TicketSourceEnum {
  SYSTEM = "System",
  EMAIL = "Email",
  WHATSAPP = "WhatsApp",
  MOBILE_APP = "MobileApp",
  API = "API",
  CALL_CENTER = "CallCenter",
}

@Table({ tableName: "TICKETS" })
export class Tickets extends Model<Tickets> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  ticket_id: string;

  @Column({ type: DataType.STRING(50), allowNull: true })
  ticket_number: string;

  @Column({ type: DataType.STRING(150), allowNull: true })
  title: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description: string;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  reported_by: string;

  @BelongsTo(() => Employees, "reported_by")
  reporter: Employees;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  assigned_to: string;

  @BelongsTo(() => Employees, "assigned_to")
  assignee: Employees;

  @ForeignKey(() => IssueCategories)
  @Column({ type: DataType.UUID, allowNull: true })
  category_id: string;

  @BelongsTo(() => IssueCategories, "category_id")
  category: IssueCategories;

  @ForeignKey(() => Priorities)
  @Column({ type: DataType.UUID, allowNull: true })
  priority_id: string;

  @BelongsTo(() => Priorities, "priority_id")
  priority: Priorities;

  @ForeignKey(() => SlaPolicies)
  @Column({ type: DataType.UUID, allowNull: true })
  sla_policy_id: string;

  @BelongsTo(() => SlaPolicies, "sla_policy_id")
  sla_policy: SlaPolicies;

  @Column({
    type: DataType.ENUM(...Object.values(TicketStatusEnum)),
    defaultValue: TicketStatusEnum.OPEN,
    allowNull: true,
  })
  status: TicketStatusEnum;

  @Column({
    type: DataType.ENUM(...Object.values(TicketSourceEnum)),
    defaultValue: TicketSourceEnum.SYSTEM,
    allowNull: true,
  })
  source: TicketSourceEnum;

  @Column({ type: DataType.TEXT, allowNull: true })
  source_note: string;

  @ForeignKey(() => Assets)
  @Column({ type: DataType.UUID, allowNull: true })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @Column({ type: DataType.UUID, allowNull: true })
  department_id: string;

  @Column({ type: DataType.DATE, allowNull: true })
  reported_on: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  due_date: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  resolved_on: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  closed_date: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  resolution_notes: string;

  @Column({ type: DataType.ARRAY(DataType.STRING), allowNull: true })
  media: string[];

  @Column({ type: DataType.FLOAT, allowNull: true })
  estimated_hours: number;

  @Column({ type: DataType.FLOAT, allowNull: true })
  actual_hours: number;

  @ForeignKey(() => AssetParts)
  @Column({ type: DataType.UUID, allowNull: true })
  part_id: string;

  @BelongsTo(() => AssetParts)
  part: AssetParts;

  @Column({
    type: DataType.ENUM(...Object.values(TicketTypeEnum)),
    allowNull: true,
  })
  ticket_type: TicketTypeEnum;

  @ForeignKey(() => Area)
  @Column({ type: DataType.UUID, allowNull: true })
  area_id: string;

  @BelongsTo(() => Area)
  area: Area;

  @Column({ type: DataType.INTEGER, defaultValue: 0, allowNull: true })
  escalation_level: number;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE })
  updated_at: Date;
}
