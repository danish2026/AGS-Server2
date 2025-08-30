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
} from "sequelize-typescript";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Tickets } from "../TICKET/tickets.entity";

@Table({ tableName: "TICKET_HISTORY" })
export class TicketHistory extends Model<TicketHistory> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @ForeignKey(() => Tickets)
  @Column({ type: DataType.UUID })
  ticket_id: string;

  @BelongsTo(() => Tickets)
  ticket: Tickets;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID })
  user_id: string;

  @BelongsTo(() => Employees)
  user: Employees;

  @Column({ type: DataType.STRING })
  action_type: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  old_value: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  new_value: string;

  @Column({ type: DataType.STRING, allowNull: true })
  field_name: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  comments: string;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;
}
