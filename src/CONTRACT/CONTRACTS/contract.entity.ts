import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Vendor } from "../../VENDORS/VENDOR/vendors.entity";

export enum ContractStatus {
  Active = "Active",
  Expired = "Expired",
  Terminated = "Terminated",
}

@Table({
  tableName: "CONTRACTS",
  timestamps: true,
})
export class Contract extends Model<Contract> {
  @PrimaryKey
  @Column({ type: DataType.UUID, defaultValue: DataType.UUIDV4 })
  contract_id: string;

  @ForeignKey(() => Vendor)
  @Column({ type: DataType.INTEGER, allowNull: false })
  vendor_id: number;

  @BelongsTo(() => Vendor)
  vendor: Vendor;

  @Column({ type: DataType.STRING(50), allowNull: false })
  contract_type: string;

  @Column({ type: DataType.DATE, allowNull: false })
  start_date: Date;

  @Column({ type: DataType.DATE, allowNull: false })
  end_date: Date;

  @Column({ type: DataType.TEXT, allowNull: false })
  scope_of_work: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  payment_terms: string;

  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false })
  contract_value: number;

  @Column({ type: DataType.TEXT, allowNull: true })
  sla_terms: string;

  @Column({ type: DataType.INTEGER, allowNull: true })
  renewal_reminder_days: number;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    comment: "Active, Expired, Terminated.",
  })
  status: ContractStatus;

  @Column({ type: DataType.STRING(255), allowNull: true })
  document_path: string;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: false })
  created_by: string;

  @BelongsTo(() => Employees, "created_by")
  creator: Employees;

  @CreatedAt
  @Column({ type: DataType.DATE })
  created_at: Date;
}
