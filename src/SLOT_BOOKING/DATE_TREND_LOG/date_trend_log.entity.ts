import { Column, DataType, Model, Table } from "sequelize-typescript";

@Table({ tableName: "DATE_TREND_LOG" })
export class DateTrendLog extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  date: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  ip_address: string;
}
