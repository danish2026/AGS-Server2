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
import { SlotBooking } from "../BOOKING_SLOT/slot-booking.entity";
import { StudentDetails } from "../../STUDENT_DETAILS/student_details.entity";

export enum FeedbackStatus {
  SUBMITTED = "submitted",
  REVIEWED = "reviewed",
  ARCHIVED = "archived",
}

@Table({
  tableName: "SLOT_BOOKING_FEEDBACK",
  timestamps: true,
})
export class SlotBookingFeedback extends Model<SlotBookingFeedback> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @ForeignKey(() => SlotBooking)
  @Column({ type: DataType.UUID, allowNull: false })
  booking_id: string;

  @BelongsTo(() => SlotBooking, "booking_id")
  booking: SlotBooking;

  @ForeignKey(() => StudentDetails)
  @Column({ type: DataType.UUID, allowNull: true })
  student_id: string;

  @BelongsTo(() => StudentDetails, "student_id")
  student: StudentDetails;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
    comment: "Rating from 1-5 for overall experience",
  })
  overall_experience: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
    comment: "Rating from 1-5 for service team",
  })
  service_team: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
    comment: "Rating from 1-5 for waiting time satisfaction",
  })
  waiting_time: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
    },
    comment: "Rating from 1-5 for appointment system",
  })
  appointment_system: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: "Additional comments and suggestions",
  })
  additional_comments: string;

  @Column({
    type: DataType.ENUM(...Object.values(FeedbackStatus)),
    allowNull: false,
    defaultValue: FeedbackStatus.SUBMITTED,
  })
  status: FeedbackStatus;

  @Column({
    type: DataType.DECIMAL(3, 2),
    allowNull: true,
    comment: "Calculated average rating",
  })
  average_rating: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: "IP address of the feedback submitter",
  })
  submitted_ip: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: "User agent of the feedback submitter",
  })
  user_agent: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  is_initial_feedback: boolean;
}
