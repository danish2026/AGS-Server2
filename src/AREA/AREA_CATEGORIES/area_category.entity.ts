import {
  Column,
  CreatedAt,
  DataType,
  HasMany,
  Model,
  Table,
  UpdatedAt,
} from "sequelize-typescript";
import { AreaType } from "../AREA_TYPES/area_type.entity";

@Table({
  tableName: "AREA_CATEGORIES",
  timestamps: true,
})
export class AreaCategory extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    field: "category_id",
  })
  category_id: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    field: "category_name",
  })
  category_name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: "category_description",
  })
  category_description: string;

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
  @HasMany(() => AreaType, { foreignKey: "category_id", as: "areaTypes" })
  areaTypes: AreaType[];
}
