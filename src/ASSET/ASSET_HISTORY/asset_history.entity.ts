import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Assets } from "../ASSETS/assets.entity";
import { AssetParts } from "../ASSET_PARTS/asset_parts.entity";

@Table({ tableName: "ASSET_HISTORY" })
export class AssetHistory extends Model<AssetHistory> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  id: string;

  @ForeignKey(() => Assets)
  @Column({ type: DataType.UUID })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @ForeignKey(() => AssetParts)
  @Column({ type: DataType.UUID, allowNull: true })
  part_id: string;

  @BelongsTo(() => AssetParts)
  part: AssetParts;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID })
  user_id: string;

  @BelongsTo(() => Employees)
  user: Employees;

  @Column({ type: DataType.STRING })
  action_type: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  old_value: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  new_value: string;

  @Column({ type: DataType.STRING, allowNull: true })
  field_name: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  comments: string;

  @Column({ type: DataType.STRING, allowNull: true })
  change_type: string; // 'asset' or 'part'

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;
} 