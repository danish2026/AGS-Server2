import {
  Table,
  Model,
  Column,
  DataType,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from "sequelize-typescript";
import { Assets } from "../ASSETS/assets.entity";

@Table({ tableName: "ASSET_QR_CODE" })
export class AssetQrCode extends Model<AssetQrCode> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @ForeignKey(() => Assets)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
    unique: true,
  })
  qrCodeData: string;

  @CreatedAt
  @Column({ field: "created_at" })
  createdAt: Date;

  @UpdatedAt
  @Column({ field: "updated_at" })
  updatedAt: Date;
}
