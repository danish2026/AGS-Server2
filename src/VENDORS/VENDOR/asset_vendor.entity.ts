import {
  Table,
  Model,
  Column,
  DataType,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from "sequelize-typescript";
import { Vendor } from "./vendors.entity";
import { AssetCategories } from "../../ASSET/ASSET_CATEGORIES/asset_categories.entity";

@Table({
  tableName: "ASSET_VENDORS",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
})
export class AssetVendor extends Model<AssetVendor> {
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  asset_vendor_id: number;

  @ForeignKey(() => AssetCategories)
  @Column({ type: DataType.UUID, allowNull: false })
  category_id: string;

  @BelongsTo(() => AssetCategories)
  category: AssetCategories;

  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  vendor_id: number;

  @BelongsTo(() => Vendor)
  vendor: Vendor;

  @CreatedAt
  @Column({ field: "created_at" })
  created_at: Date;

  @UpdatedAt
  @Column({ field: "updated_at" })
  updated_at: Date;
}
