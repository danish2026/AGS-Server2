import {
  Table,
  Model,
  Column,
  DataType,
  PrimaryKey,
  Default,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from "sequelize-typescript";
import { Tickets } from "../TICKET/tickets.entity";
import { SlaPolicies } from "../SLA_POLICIES/sla_policies.entity";

@Table({ tableName: "TICKET_SLA_TRACKING" })
export class TicketSlaTracking extends Model<TicketSlaTracking> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @ForeignKey(() => Tickets)
  @Column({ type: DataType.UUID })
  ticket_id: string;

  @BelongsTo(() => Tickets)
  ticket: Tickets;

  @ForeignKey(() => SlaPolicies)
  @Column({ type: DataType.UUID })
  sla_policy_id: string;

  @BelongsTo(() => SlaPolicies)
  slaPolicy: SlaPolicies;

  @Column({ type: DataType.DATE })
  response_due_date: Date;

  @Column({ type: DataType.DATE })
  resolution_due_date: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  first_response_date: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  resolution_date: Date;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  response_sla_breached: boolean;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  resolution_sla_breached: boolean;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE })
  updated_at: Date;
}
