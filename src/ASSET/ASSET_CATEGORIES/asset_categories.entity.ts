import {
  Column,
  DataType,
  Default,
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { Assets } from "../ASSETS/assets.entity";

@Table({ tableName: "ASSET_CATEGORIES" })
export class AssetCategories extends Model<AssetCategories> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  category_id: string;

  @Column({ type: DataType.STRING(100), allowNull: false })
  name: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  description?: string;

  @HasMany(() => Assets)
  assets: Assets[];
}
