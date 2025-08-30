import { Table, Column, Model, DataType } from "sequelize-typescript";

@Table({
  tableName: "organizations",
  timestamps: true,
})
export class Organization extends Model<Organization> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id?: number;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    unique: true,
  })
  code: string;
  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  type: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    unique: true,
  })
  email: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  phone: string;

  @Column({
    type: DataType.ENUM("Active", "Inactive"),
    allowNull: false,
    defaultValue: "Active",
  })
  status: "Active" | "Inactive";

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  address?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  website?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  contact_person?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description?: string;
}
