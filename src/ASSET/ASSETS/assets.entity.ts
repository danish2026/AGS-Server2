import {
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { Area } from "../../AREA/AREAS/area.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Vendor } from "../../VENDORS/VENDOR/vendors.entity";
import { AssetCategories } from "../ASSET_CATEGORIES/asset_categories.entity";
import { AssetParts } from "../ASSET_PARTS/asset_parts.entity";
import { AssetQrCode } from "../ASSET_QR_CODE/asset_qr_code.entity";

@Table({ tableName: "ASSETS" })
export class Assets extends Model<Assets> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  asset_id: string;

  @Column({ type: DataType.STRING, unique: true, allowNull: false })
  asset_code: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @ForeignKey(() => AssetCategories)
  @Column({ type: DataType.UUID, allowNull: false })
  category_id: string;

  @BelongsTo(() => AssetCategories)
  category: AssetCategories;

  @Column({ type: DataType.STRING, allowNull: true })
  serial_number: string;

  @Column({ type: DataType.STRING, allowNull: true })
  model_number: string;

  @Column({ type: DataType.STRING, allowNull: true })
  manufacturer: string;

  @Column({ type: DataType.DATE, allowNull: true })
  purchase_date: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  warranty_expiry: Date;

  @Column({ type: DataType.STRING, allowNull: true })
  model: string;

  @Column({ type: DataType.STRING, allowNull: true })
  condition: string;

  @Column({ type: DataType.STRING, allowNull: true })
  warranty: string;

  @Column({ type: DataType.DATE, allowNull: true })
  installed_date: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  start_operation_date: Date;

  @Column({ type: DataType.STRING, allowNull: true })
  notes: string;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  assigned_to: string;

  @BelongsTo(() => Employees)
  assigned: Employees;

  @ForeignKey(() => Area)
  @Column({ type: DataType.UUID, allowNull: false })
  location_id: string;

  @BelongsTo(() => Area)
  location: Area;

  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: true })
  vendor_id: number;

  @BelongsTo(() => Vendor)
  vendor: Vendor;

  @Column({
    type: DataType.ENUM("Active", "Under Maintenance", "Standby", "Retired"),
    defaultValue: "Active",
    allowNull: false,
  })
  status: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  current_value: number;

  @Column({ type: DataType.DATE, defaultValue: DataType.NOW })
  created_at: Date;

  @Column({ type: DataType.DATE, defaultValue: DataType.NOW })
  updated_at: Date;

  @HasMany(() => AssetParts)
  asset_parts: AssetParts[];

  @HasMany(() => AssetQrCode, { foreignKey: "asset_id", as: "assetQrCodes" })
  assetQrCodes: AssetQrCode[];
}
