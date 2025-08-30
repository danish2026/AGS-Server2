import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { AssetParts } from "../../ASSET/ASSET_PARTS/asset_parts.entity";
import { Users } from "../../USERS/users.entity";

@Table({
  tableName: "PART_REPLACEMENT_LOG",
})
export class PartReplacementLog extends Model<PartReplacementLog> {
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
    type: DataType.STRING(100),
    allowNull: false,
  })
  old_serial: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  new_serial: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  replaced_on: Date;

  @ForeignKey(() => Users)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  replaced_by: string;

  @BelongsTo(() => Users)
  assigned_user: Users;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  reason: string;
}
