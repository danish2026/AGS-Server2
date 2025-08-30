import { Column, DataType, Model, Table } from "sequelize-typescript";

@Table({
  tableName: "VENDOR_CATEGORIES",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
})
export class VendorCategories extends Model<VendorCategories> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  vendor_category_id: string;

  @Column({ type: DataType.STRING(100), allowNull: false })
  category_name: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description: string;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  created_at: Date;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  updated_at: Date;
} 