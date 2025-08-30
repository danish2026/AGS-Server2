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

export enum TicketQueueSourceEnum {
  WHATSAPP = "WhatsApp",
  MAIL = "Email",
}

@Table({ tableName: "TICKET_QUEUE" })
export class TicketQueue extends Model<TicketQueue> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @Column({
    type: DataType.ENUM(...Object.values(TicketQueueSourceEnum)),
    allowNull: false,
  })
  source: TicketQueueSourceEnum;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: false })
  sender: string;

  @BelongsTo(() => Employees, "sender")
  senderEmployee: Employees;

  @Column({ type: DataType.TEXT, allowNull: false })
  body: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  attachment: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  processed: boolean;

  @ForeignKey(() => Tickets)
  @Column({ type: DataType.UUID, allowNull: false })
  ticket_id: string;

  @BelongsTo(() => Tickets, "ticket_id")
  ticket: Tickets;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;
}
