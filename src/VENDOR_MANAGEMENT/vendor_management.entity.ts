import { Column, DataType, HasMany, Model, Table, BelongsTo, ForeignKey } from "sequelize-typescript";
import { Employees } from "../EMPLOYEES/employees.entity";

export enum VendorStatus {
  LEAD = 'lead',
  ACTIVE_COMPLIANT = 'active_compliant',
  ACTIVE_DOCUMENT_EXPIRED = 'active_document_expired',
  ACTIVE_EXPIRY_IN_30_DAYS = 'active_expiry_in_30_days',
  SUSPENDED = 'suspended',
  PENDING_APPROVAL = 'pending_approval'
}

export enum VendorType {
  QUALIFIED = 'qualified',
  LEAD = 'lead',
  SUSPENDED = 'suspended',
  PENDING_APPROVAL = 'pending_approval'
}

export enum VendorOrigin {
  KSA = 'ksa',
  OUTSIDE_KSA = 'outside_ksa'
}

export enum VendorClassification {
  PRIMARY = 'primary',
  SECONDARY = 'secondary'
}

@Table({
  tableName: "VENDOR_MANAGEMENT",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
})
export class VendorManagement extends Model<VendorManagement> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  vendor_management_id: string;

  // Basic Information
  @Column({ type: DataType.STRING(255), allowNull: false })
  company_name: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  contact_person_name: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  job_title: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  email: string;

  @Column({ type: DataType.STRING(20), allowNull: true })
  phone: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  address: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  website: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description: string;

  @Column({ type: DataType.INTEGER, allowNull: true, validate: { min: 1, max: 5 } })
  rating: number;

  // Service Information
  @Column({ type: DataType.STRING(100), allowNull: true })
  service_category: string;

  // Vendor Classification
  @Column({ 
    type: DataType.ENUM(...Object.values(VendorClassification)), 
    allowNull: false, 
    defaultValue: VendorClassification.SECONDARY 
  })
  vendor_classification: VendorClassification;

  // Vendor Type and Status
  @Column({ 
    type: DataType.ENUM(...Object.values(VendorType)), 
    allowNull: false, 
    defaultValue: VendorType.LEAD 
  })
  vendor_type: VendorType;

  @Column({ 
    type: DataType.ENUM(...Object.values(VendorStatus)), 
    allowNull: false, 
    defaultValue: VendorStatus.LEAD 
  })
  status: VendorStatus;

  // Origin and Documents
  @Column({ 
    type: DataType.ENUM(...Object.values(VendorOrigin)), 
    allowNull: true 
  })
  vendor_origin: VendorOrigin;

  // Document Information for KSA Vendors
  @Column({ type: DataType.STRING(100), allowNull: true })
  cr_number: string;

  @Column({ type: DataType.DATE, allowNull: true })
  cr_expiry_date: Date;

  @Column({ type: DataType.STRING(100), allowNull: true })
  vat_number: string;

  @Column({ type: DataType.DATE, allowNull: true })
  vat_expiry_date: Date;

  // Document Information for Non-KSA Vendors
  @Column({ type: DataType.STRING(100), allowNull: true })
  trading_license_number: string;

  @Column({ type: DataType.DATE, allowNull: true })
  trading_license_expiry_date: Date;

  @Column({ type: DataType.STRING(100), allowNull: true })
  tax_registration_number: string;

  @Column({ type: DataType.DATE, allowNull: true })
  tax_registration_expiry_date: Date;

  // Bank Details
  @Column({ type: DataType.STRING(100), allowNull: true })
  bank_name: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  bank_account_number: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  bank_swift_code: string;

  // Additional Documents
  @Column({ type: DataType.TEXT, allowNull: true })
  company_profile: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  past_projects: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  other_documents: string;

  // Vendor Manager Assignment
  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  vendor_manager_id: string;

  @BelongsTo(() => Employees)
  vendor_manager: Employees;

  @Column({ type: DataType.DATE, allowNull: true })
  vendor_manager_assigned_date: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  vendor_manager_assignment_reason: string;

  // Approval Workflow
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  is_approved: boolean;

  @Column({ type: DataType.DATE, allowNull: true })
  approval_date: Date;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  approved_by: string;

  @BelongsTo(() => Employees)
  approver: Employees;

  // Document Validation
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  documents_validated: boolean;

  @Column({ type: DataType.DATE, allowNull: true })
  documents_validated_date: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  validation_notes: string;

  // Suspension Information
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  is_suspended: boolean;

  @Column({ type: DataType.DATE, allowNull: true })
  suspended_date: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  suspension_reason: string;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  suspended_by: string;

  @BelongsTo(() => Employees)
  suspender: Employees;

  // Performance Tracking
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  total_contracts: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false, defaultValue: 0 })
  total_contract_value: number;

  @Column({ type: DataType.DATE, allowNull: true })
  last_contract_date: Date;

  // System Fields
  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  created_at: Date;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  updated_at: Date;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  created_by: string;

  @BelongsTo(() => Employees)
  creator: Employees;

  @ForeignKey(() => Employees)
  @Column({ type: DataType.UUID, allowNull: true })
  updated_by: string;

  @BelongsTo(() => Employees)
  updater: Employees;
} 