import {
  Column,
  DataType,
  Model,
  Table,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Assets } from "../ASSETS/assets.entity";

@Table({
  tableName: "ASSET_DOCUMENTS",
})
export class AssetDocuments extends Model<AssetDocuments> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  doc_id: string;

  @ForeignKey(() => Assets)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  doc_type: string;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: false,
  })
  file_url: string[];

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  uploaded_at: Date;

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
