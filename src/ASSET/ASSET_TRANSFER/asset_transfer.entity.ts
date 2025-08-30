import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Assets } from "../../ASSET/ASSETS/assets.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Area } from "../../AREA/AREAS/area.entity";

@Table({
  tableName: "ASSET_TRANSFER",
})
export class AssetTransfer extends Model<AssetTransfer> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  movement_id: string;

  @ForeignKey(() => Assets)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @ForeignKey(() => Area)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  from_location_id: string;

  @BelongsTo(() => Area, {
    foreignKey: "from_location_id",
    as: "from_location",
  })
  from_location: Area;

  @ForeignKey(() => Area)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  to_location_id: string;

  @BelongsTo(() => Area, {
    foreignKey: "to_location_id",
    as: "to_location",
  })
  to_location: Area;

  @ForeignKey(() => Employees)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  moved_by: string;

  @BelongsTo(() => Employees)
  employee: Employees;

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  moved_at: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  remarks: string;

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
