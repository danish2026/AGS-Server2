import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { AssetPartRequest } from "../ASSET_PART_REQUEST/asset_part_request.entity";

@Table({
  tableName: "ASSET_USED_COUNT",
  timestamps: true,
})
export class AssetUsedCount extends Model<AssetUsedCount> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  used_count_id: string;

  @ForeignKey(() => AssetPartRequest)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  request_id: string;

  @BelongsTo(() => AssetPartRequest, { foreignKey: "request_id" })
  request: AssetPartRequest;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  used_count: number;

  @Column({
    type: DataType.ENUM("Asset", "Part"),
    allowNull: false,
    defaultValue: "Asset",
  })
  count_type: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  last_used_date: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  usage_notes: string;

  @Column({
    type: DataType.ENUM("Active", "Inactive", "Depleted"),
    allowNull: false,
    defaultValue: "Active",
  })
  status: string;
}