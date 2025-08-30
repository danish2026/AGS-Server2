import {
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  Table,
  UpdatedAt,
  BelongsTo,
} from "sequelize-typescript";
import { Assets } from "../ASSET/ASSETS/assets.entity";

@Table({
  tableName: "asset_movement_history",
  timestamps: true,
})
export class AssetMovementHistory extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    field: "id",
  })
  id: string;

  @ForeignKey(() => Assets)
  @Column({
    type: DataType.UUID,
    allowNull: false,
    field: "asset_id",
  })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: "from_location",
  })
  from_location: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: "to_location",
  })
  to_location: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: "moved_by",
  })
  moved_by: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    field: "movement_date",
  })
  movement_date: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: "reason",
  })
  reason: string;

  @CreatedAt
  @Column({
    field: "created_at",
  })
  created_at: Date;

  @UpdatedAt
  @Column({
    field: "updated_at",
  })
  updated_at: Date;
}
