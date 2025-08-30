import {
  Column,
  DataType,
  Model,
  Table,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Users } from "../USERS/users.entity";
import { Roles } from "../ROLES/roles.entity";

@Table({
  tableName: "EMPLOYEES",
})
export class Employees extends Model<Employees> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  employee_id: string;

  @ForeignKey(() => Users)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  user_id: string;

  @BelongsTo(() => Users)
  user: Users;

  @ForeignKey(() => Roles)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  role_id: string;

  @BelongsTo(() => Roles)
  role: Roles;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    unique: true,
  })
  employee_code: string;

  // Personal Information Fields (Missing)
  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  first_name: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  middle_name: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  last_name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
  })
  email: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  phone: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  date_of_birth: Date;

  @Column({
    type: DataType.ENUM("male", "female", "other"),
    allowNull: false,
    defaultValue: "male",
  })
  gender: string;

  // Address Information Fields (Missing)
  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  address: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  city: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  state: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  zip_code: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  country: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  bio: string;

  // System User Fields (Missing)
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  isSystemUser: boolean;

  // Employment Status Field (Missing)
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  is_active: boolean;

  // Existing fields
  @Column({
    type: DataType.DATEONLY,
    allowNull: true,
  })
  joining_date: Date;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  employment_type: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  qualification: string;

  @Column({
    type: DataType.DECIMAL(4, 1),
    allowNull: true,
  })
  experience_years: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  salary: number;

  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  bank_account_number: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  ifsc_code: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  pan_number: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    defaultValue:
      "https://bairuha-bucket.s3.ap-south-1.amazonaws.com/bliss-garden/1744894245970-wp12792744-messi-copa-america-4k-wallpapers.jpg",
  })
  photo_url: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    defaultValue: "active",
  })
  status: string;

  @Column({
    type: DataType.STRING(5),
    allowNull: true,
  })
  blood_group: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  emergency_contact: string;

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
