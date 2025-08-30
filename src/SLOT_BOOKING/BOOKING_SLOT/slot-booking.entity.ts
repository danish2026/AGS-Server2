import {
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { StudentDetails } from "../../STUDENT_DETAILS/student_details.entity";
import { Slot } from "../SLOT/slot.entity";

export enum BookingType {
  CHANGE = "change",
  NEW = "new",
  RESCHEDULE = "reschedule",
  CANCEL = "cancel",
}

export enum BookingStatus {
  PENDING = "pending",
  COMPLETED = "completed",
  EXPIRED = "expired",
  CANCELLED = "cancelled",
}

@Table({
  tableName: "SLOT_BOOKINGS",
  timestamps: true,
})
export class SlotBooking extends Model<SlotBooking> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @ForeignKey(() => StudentDetails)
  @Column({ type: DataType.UUID, allowNull: true })
  student_id: string;

  @BelongsTo(() => StudentDetails, "student_id")
  student: StudentDetails;

  @Column({ type: DataType.STRING, allowNull: true })
  phone_number: string;

  @Column({ type: DataType.STRING, allowNull: true })
  email: string;

  @ForeignKey(() => Slot)
  @Column({ type: DataType.UUID, allowNull: false })
  slot_id: string;

  @BelongsTo(() => Slot, "slot_id")
  slot: Slot;

  @Column({
    type: DataType.ENUM(...Object.values(BookingType)),
    allowNull: true,
    defaultValue: BookingType.NEW,
  })
  type: BookingType;

  @Column({
    type: DataType.ENUM(...Object.values(BookingStatus)),
    allowNull: true,
    defaultValue: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @Column({ type: DataType.DATE, allowNull: true })
  scanned_at: Date;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  feedback_email_sent: boolean;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  is_on_gate_booking: boolean;

  @Column({ type: DataType.STRING, allowNull: true })
  student_info: string;
}
