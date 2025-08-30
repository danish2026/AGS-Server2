import { Column, DataType, HasMany, Model, Table } from "sequelize-typescript";
import { Employees } from "../EMPLOYEES/employees.entity";
import { RolePermission } from "../ROLE_PERMISSION/role_permission.entity";

@Table({
  tableName: "ROLES",
})
export class Roles extends Model<Roles> {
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
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isActive: boolean;

  @HasMany(() => Employees)
  users: Employees[];

  @HasMany(() => RolePermission)
  rolePermissions: RolePermission[];
}
