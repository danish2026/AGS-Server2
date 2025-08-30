import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
  UpdatedAt,
} from "sequelize-typescript";
import { AreaCategory } from "../AREA_CATEGORIES/area_category.entity";
import { Area } from "../AREAS/area.entity";

export enum SecurityLevelEnum {
  HIGH = "HIGH",
  STANDARD = "STANDARD",
  RESTRICTED = "RESTRICTED",
  SECURE = "SECURE",
  CONFIDENTIAL = "CONFIDENTIAL",
}

@Table({
  tableName: "AREA_TYPES",
  timestamps: true,
})
export class AreaType extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    field: "area_type_id",
  })
  area_type_id: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    field: "type_name",
  })
  type_name: string;

  @ForeignKey(() => AreaCategory)
  @Column({
    type: DataType.UUID,
    allowNull: false,
    field: "category_id",
  })
  category_id: string;

  @BelongsTo(() => AreaCategory, { foreignKey: "category_id", as: "category" })
  category: AreaCategory;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: "type_description",
  })
  type_description: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: false,
    field: "requires_manager",
  })
  requires_manager: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: true,
    field: "allows_visitors",
  })
  allows_visitors: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: false,
    field: "has_capacity",
  })
  has_capacity: boolean;

  @Column({
    type: DataType.ENUM(...Object.values(SecurityLevelEnum)),
    allowNull: false,
    defaultValue: SecurityLevelEnum.STANDARD,
    field: "security_level",
  })
  security_level: SecurityLevelEnum;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    field: "sort_order",
  })
  sort_order: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    field: "is_active",
  })
  is_active: boolean;

  @CreatedAt
  @Column({
    field: "created_at",
  })
  created_at: Date;

  @UpdatedAt
  @Column({
    field: "updated_at",
  })
  updated_at: Date;

  // Relations
  @HasMany(() => Area, { foreignKey: "area_type", as: "areas" })
  areas: Area[];
}
