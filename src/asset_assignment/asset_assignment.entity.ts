import {
  Column,
  DataType,
  Model,
  Table,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Assets } from "../ASSET/ASSETS/assets.entity";
import { Users } from "../USERS/users.entity";
import { Department } from "../department/department.entity";

@Table({
  tableName: "ASSET_ASSIGNMENT",
})
export class AssetAssignment extends Model<AssetAssignment> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  assignment_id: string;

  @ForeignKey(() => Assets)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @ForeignKey(() => Users)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  assigned_to: string;

  @BelongsTo(() => Users)
  user: Users;

  @ForeignKey(() => Department)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  department_id: string;

  @BelongsTo(() => Department)
  department: Department;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  assigned_date: Date;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  status: string;

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  updated_at: Date;
}
