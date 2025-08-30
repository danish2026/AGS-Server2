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

@Table({ tableName: "TICKET_WATCHERS" })
export class TicketWatchers extends Model<TicketWatchers> {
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

  @BelongsTo(() => Employees, "user_id")
  user: Employees;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID })
  added_by: string;

  @BelongsTo(() => Employees, "added_by")
  addedBy: Employees;

  @CreatedAt
  @Column({ type: DataType.DATE })
  added_date: Date;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  is_active: boolean;
}
