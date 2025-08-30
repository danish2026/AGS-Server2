import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";

@Table({
  tableName: "SLOT",
  timestamps: true,
})
export class Slot extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    field: "slot_id",
  })
  slot_id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: "from_time",
  })
  start_time: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: "to_time",
  })
  end_time: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: "duration",
    comment: "Duration in minutes",
  })
  duration: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: "total_capacity",
    comment: "Total capacity for this slot",
  })
  total_capacity: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: "allocated_for_change",
    comment: "Number of slots allocated for changes",
  })
  allocated_for_change: number;

  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  on_gate_count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: "reschedule_count",
    comment: "Number of times this slot has been rescheduled",
  })
  reschedule_count: number;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
    field: "date",
  })
  date: string;
}
