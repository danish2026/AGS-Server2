import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Users } from "../../USERS/users.entity";
import { Vendor } from "../../VENDORS/VENDOR/vendors.entity";
import { Assets } from "../ASSETS/assets.entity";

@Table({
  tableName: "ASSET_PARTS",
})
export class AssetParts extends Model<AssetParts> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  part_id: string;

  @Column({ type: DataType.STRING, unique: true, allowNull: false })
  part_code: string;

  @ForeignKey(() => Assets)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  asset_id: string;

  @BelongsTo(() => Assets, { foreignKey: "asset_id" })
  asset: Assets;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  part_name: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  part_type: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  serial_number: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  model_number: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  manufacturer: string;

  @ForeignKey(() => Vendor)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  vendor_id: number;

  @BelongsTo(() => Vendor, { foreignKey: "vendor_id" })
  vendor: Vendor;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  install_date: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  warranty_expiry: Date;

  @Column({
    type: DataType.ENUM("Active", "Faulty", "Replaced", "Retired"),
    allowNull: false,
    defaultValue: "Active",
  })
  status: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  current_value: number;

  @Column({ type: DataType.STRING, allowNull: true })
  condition: string;

  @Column({ type: DataType.STRING, allowNull: true })
  warranty: string;

  @Column({ type: DataType.DATE, allowNull: true })
  purchase_date: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  start_operation_date: Date;

  @Column({ type: DataType.STRING, allowNull: true })
  notes: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  image_url: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  used_count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  remaining_count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  balance_count: number;

  @ForeignKey(() => Users)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  assigned_to: string;

  @BelongsTo(() => Users, { foreignKey: "assigned_to" })
  assigned_user: Users;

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
