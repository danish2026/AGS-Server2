import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Assets } from "../ASSETS/assets.entity";
import { AssetParts } from "../ASSET_PARTS/asset_parts.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";

@Table({
  tableName: "ASSET_PART_REQUEST",
})
export class AssetPartRequest extends Model<AssetPartRequest> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  request_id: string;

  @ForeignKey(() => Assets)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  asset_id: string;

  @BelongsTo(() => Assets, { foreignKey: "asset_id" })
  asset: Assets;

  @ForeignKey(() => AssetParts)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  part_id: string;

  @BelongsTo(() => AssetParts, { foreignKey: "part_id" })
  part: AssetParts;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
  })
  count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  used_count: number;

  @Column({
    type: DataType.ENUM("Replacement", "Maintenance", "Upgrade", "Emergency"),
    allowNull: false,
    defaultValue: "Replacement",
  })
  request_type: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  reason: string;

  @ForeignKey(() => Employees)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  approved_by: string;

  @BelongsTo(() => Employees, { foreignKey: "approved_by" })
  approved_employee: Employees;

  @ForeignKey(() => Employees)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  reported_by: string;

  @BelongsTo(() => Employees, { foreignKey: "reported_by" })
  reported_employee: Employees;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  required_by_date: Date;

  @Column({
    type: DataType.ENUM("Pending", "Approved", "Rejected", "In Progress", "Completed"),
    allowNull: false,
    defaultValue: "Pending",
  })
  status: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  approval_notes: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  approved_at: Date;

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