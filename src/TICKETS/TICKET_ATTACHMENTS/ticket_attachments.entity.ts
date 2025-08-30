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

@Table({ tableName: "TICKET_ATTACHMENTS" })
export class TicketAttachments extends Model<TicketAttachments> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  attachment_id: string;

  @ForeignKey(() => Tickets)
  @Column({ type: DataType.UUID })
  ticket_id: string;

  @BelongsTo(() => Tickets)
  ticket: Tickets;

  @Column({ type: DataType.TEXT })
  file_url: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  notes: string;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID })
  uploaded_by: string;

  @BelongsTo(() => Employees)
  uploader: Employees;

  @CreatedAt
  @Column({ type: DataType.DATE })
  uploaded_on: Date;
}
