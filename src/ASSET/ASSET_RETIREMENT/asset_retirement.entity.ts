import { ApiProperty } from "@nestjs/swagger";
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Assets } from "../ASSETS/assets.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";

@Table({
  tableName: "ASSET_RETIREMENT",
})
export class AssetRetirement extends Model<AssetRetirement> {
  @ApiProperty({ description: "Retirement record ID" })
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  retirement_id: string;

  @ApiProperty({ description: "Asset ID" })
  @ForeignKey(() => Assets)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @ApiProperty({ description: "User ID of the person retiring the asset" })
  @ForeignKey(() => Employees)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  retired_by: string;

  @BelongsTo(() => Employees)
  employee: Employees;

  @ApiProperty({ description: "Retirement date" })
  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  date: Date;

  @ApiProperty({ description: "Reason for retirement" })
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  reason: string;

  @ApiProperty({ description: "Additional notes", required: false })
  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  notes: string;

  @ApiProperty({ description: "Created at", required: false })
  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  created_at: Date;

  @ApiProperty({ description: "Updated at", required: false })
  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  updated_at: Date;
}
