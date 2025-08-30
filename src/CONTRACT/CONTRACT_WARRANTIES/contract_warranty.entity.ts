import {
  Table,
  Model,
  Column,
  DataType,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Contract } from "../CONTRACTS/contract.entity";
import { Assets } from "../../ASSET/ASSETS/assets.entity";

@Table({
  tableName: "CONTRACT_WARRANTIES",
  timestamps: true,
})
export class ContractWarranty extends Model<ContractWarranty> {
  @PrimaryKey
  @Column({ type: DataType.UUID, defaultValue: DataType.UUIDV4 })
  warranty_id: string;

  @ForeignKey(() => Contract)
  @Column({ type: DataType.UUID, allowNull: true })
  contract_id: string;

  @BelongsTo(() => Contract)
  contract: Contract;

  @ForeignKey(() => Assets)
  @Column({ type: DataType.UUID, allowNull: true })
  asset_id: string;

  @BelongsTo(() => Assets)
  asset: Assets;

  @Column({ type: DataType.TEXT, allowNull: false })
  coverage_details: string;

  @Column({ type: DataType.DATE, allowNull: false })
  start_date: Date;

  @Column({ type: DataType.DATE, allowNull: false })
  end_date: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  notes: string;
}
