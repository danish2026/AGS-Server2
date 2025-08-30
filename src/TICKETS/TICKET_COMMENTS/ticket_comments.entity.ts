import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Tickets } from "../TICKET/tickets.entity";

export enum TicketCommentTypeEnum {
  PUBLIC = "Public",
  INTERNAL_NOTE = "Internal note",
}

@Table({ tableName: "TICKET_COMMENTS" })
export class TicketComments extends Model<TicketComments> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  comment_id: string;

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

  @Column({ type: DataType.TEXT })
  message: string;

  @CreatedAt
  @Column({ type: DataType.DATE })
  timestamp: Date;

  @Column({ type: DataType.ENUM(...Object.values(TicketCommentTypeEnum)) })
  type: TicketCommentTypeEnum;

  // Nested reply functionality
  @ForeignKey(() => TicketComments)
  @Column({ type: DataType.UUID, allowNull: true })
  parent_comment_id: string;

  @BelongsTo(() => TicketComments, { as: "parentComment" })
  parentComment: TicketComments;

  @HasMany(() => TicketComments, {
    as: "replies",
    foreignKey: "parent_comment_id",
  })
  replies: TicketComments[];

  // Helper method to check if comment is a reply
  isReply(): boolean {
    return !!this.parent_comment_id;
  }

  // Helper method to check if comment has replies
  hasReplies(): boolean {
    return this.replies && this.replies.length > 0;
  }
}
