import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Vendor } from "../VENDOR/vendors.entity";

@Table({
  tableName: "VENDOR_PERFORMANCE",
  timestamps: false,
})
export class VendorPerformance extends Model<VendorPerformance> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  performance_id: number;

  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  vendor_id: number;

  @BelongsTo(() => Vendor)
  vendor: Vendor;

  @Column({ type: DataType.DECIMAL(3, 1), allowNull: false })
  rating: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  on_time_completion: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  cost_rating: number;

  @Column({ type: DataType.DATE, allowNull: false })
  last_audit_date: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  comment?: string;
}
