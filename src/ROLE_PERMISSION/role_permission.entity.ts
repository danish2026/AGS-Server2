import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Permission } from "../PERMISSIONS/permission.entity";
import { Roles } from "../ROLES/roles.entity";

@Table({ tableName: "ROLE_PERMISSION" })
export class RolePermission extends Model<RolePermission> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => Roles)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  roleId: string;

  @ForeignKey(() => Permission)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  permissionId: string;

  @BelongsTo(() => Roles)
  role: Roles;

  @BelongsTo(() => Permission)
  permission: Permission;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isActive: boolean;
}
