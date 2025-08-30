import {
  Table,
  Model,
  Column,
  DataType,
  PrimaryKey,
  Default,
  CreatedAt,
  UpdatedAt,
} from "sequelize-typescript";

@Table({ tableName: "TICKETS_PRIORITIES" })
export class Priorities extends Model<Priorities> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @Column({ type: DataType.INTEGER, allowNull: false })
  level: number;

  @Column({ type: DataType.STRING, allowNull: true })
  color_code: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description: string;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE })
  updated_at: Date;
}
