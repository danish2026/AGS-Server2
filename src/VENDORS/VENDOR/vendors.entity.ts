import { Column, DataType, HasMany, Model, Table } from "sequelize-typescript";
import { VendorPerformance } from "../VENDOR_PERFORMANCE/vendor_performance.entity";
import { AssetVendor } from './asset_vendor.entity';

@Table({
  tableName: "VENDORS",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
})
export class Vendor extends Model<Vendor> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  vendor_id: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  business_name: string;

  @Column({ type: DataType.STRING(50), allowNull: true })
  tax_id: string;

  @Column({ type: DataType.STRING(50), allowNull: true })
  registration_no: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  contact_person: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  email: string;

  @Column({ type: DataType.STRING(20), allowNull: true })
  phone: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  address: string;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  is_blacklisted: boolean;

  @Column({ type: DataType.TEXT, allowNull: true })
  blacklisted_reason: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  remove_blacklisted_reason: string;

  @HasMany(() => VendorPerformance)
  vendor_performances: VendorPerformance[];

  @HasMany(() => AssetVendor)
  asset_vendor_categories: AssetVendor[];

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  created_at: Date;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  updated_at: Date;
}
