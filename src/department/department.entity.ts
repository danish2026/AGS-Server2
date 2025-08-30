import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  Default,
} from "sequelize-typescript";
import { Employees } from "../EMPLOYEES/employees.entity";
import { Users } from "../USERS/users.entity";

@Table({
  tableName: "DEPARTMENT",
})
export class Department extends Model<Department> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    unique: true,
  })
  dept_code: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  dept_name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  dept_description: string;

  @ForeignKey(() => Department)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  parent_dept_id: string;

  @BelongsTo(() => Department, { foreignKey: "parent_dept_id", as: "parent" })
  parent: Department;

  @ForeignKey(() => Employees)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  dept_head_id: string;

  @BelongsTo(() => Employees, { foreignKey: "dept_head_id", as: "dept_head" })
  dept_head: Employees;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  contact_person: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  contact_email: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  contact_phone: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  building_id: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  physical_address: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  location_code: string;

  @Default(0)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  employee_count: number;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  operational_hours: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  dept_type: string;

  @Default(true)
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  is_active: boolean;

  @Default("ACTIVE")
  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    defaultValue: "ACTIVE",
  })
  status: string;

  @Default(DataType.NOW)
  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  created_date: Date;

  @ForeignKey(() => Users)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  created_by: string;

  @Default(DataType.NOW)
  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  modified_date: Date;

  @ForeignKey(() => Users)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  modified_by: string;
}
