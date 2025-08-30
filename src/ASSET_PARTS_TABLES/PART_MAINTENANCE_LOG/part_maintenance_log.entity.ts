import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { AssetParts } from "../../ASSET/ASSET_PARTS/asset_parts.entity";

@Table({
  tableName: "PART_MAINTENANCE_LOG",
})
export class PartMaintenanceLog extends Model<PartMaintenanceLog> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  log_id: string;

  @ForeignKey(() => AssetParts)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  part_id: string;

  @BelongsTo(() => AssetParts)
  asset_parts: AssetParts;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  checklist_id: string;

  @Column({
    type: DataType.ENUM("Manual", "Scheduled"),
    allowNull: false,
  })
  maintenance_type: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  performed_by: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  remarks: string;

  @Column({
    type: DataType.ENUM("Passed", "Issue Found"),
    allowNull: false,
  })
  status: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  performed_on: Date;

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
