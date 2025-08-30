import {
  Table,
  Model,
  Column,
  DataType,
  PrimaryKey,
  Default,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Assets } from "../ASSETS/assets.entity";

@Table({ tableName: "ASSET_IMAGES" })
export class AssetImages extends Model<AssetImages> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @ForeignKey(() => Assets)
  @Column({ type: DataType.UUID, allowNull: false })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @Column({ type: DataType.ARRAY(DataType.STRING), allowNull: false })
  urls: string[];

  @Column({ type: DataType.STRING, allowNull: false })
  uploaded_by: string;

  @Column({ type: DataType.DATE, allowNull: false })
  date: Date;
}
