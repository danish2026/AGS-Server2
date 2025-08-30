import { Column, DataType, HasMany, Model, Table } from "sequelize-typescript";
import { SlotBooking } from "../SLOT_BOOKING/BOOKING_SLOT/slot-booking.entity";

@Table({ tableName: "STUDENT_DETAILS" })
export class StudentDetails extends Model<StudentDetails> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  student_id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  full_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  arabic_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  father_phone: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  mother_number: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  father_email: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  mother_email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  grade: string;

  @HasMany(() => SlotBooking)
  slot_bookings: SlotBooking[];
}
