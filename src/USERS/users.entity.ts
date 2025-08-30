import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasOne,
  Model,
  Table,
} from "sequelize-typescript";
import { PartReplacementLog } from "../ASSET_PARTS_TABLES/PART_REPLACEMENT_LOG/part_replacement_log.entity";
import { Employees } from "../EMPLOYEES/employees.entity";
import { Roles } from "../ROLES/roles.entity";

@Table({
  tableName: "USERS",
})
export class Users extends Model<Users> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  user_id: string;

  @ForeignKey(() => Roles)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  role_id: string;

  @BelongsTo(() => Roles)
  role: Roles;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  full_name: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    unique: true,
  })
  email: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  password: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  phone: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    defaultValue:
      "https://bairuha-bucket.s3.ap-south-1.amazonaws.com/bliss-garden/1744894245970-wp12792744-messi-copa-america-4k-wallpapers.jpg",
  })
  profile_photo: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  refresh_token: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  refresh_token_expires: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  fcm_token: string;

  @HasOne(() => Employees)
  employees: Employees;

  @HasOne(() => PartReplacementLog)
  PART_REPLACEMENT_LOG: PartReplacementLog;
}
