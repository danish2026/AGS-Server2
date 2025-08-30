import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  HasMany,
  HasOne,
  Model,
  Table,
  UpdatedAt,
} from "sequelize-typescript";
import { AreaCategory } from "../AREA_CATEGORIES/area_category.entity";
import { AreaType } from "../AREA_TYPES/area_type.entity";
import { Room } from "../ROOMS/room.entity";

export enum AreaStatusEnum {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  CONSTRUCTION = "CONSTRUCTION",
  AVAILABLE = "AVAILABLE",
  OCCUPIED = "OCCUPIED",
  BLOCKED = "BLOCKED",
  MAINTENANCE = "MAINTENANCE",
  RESERVED = "RESERVED",
}

@Table({
  tableName: "AREA",
  timestamps: true,
})
export class Area extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    field: "area_id",
  })
  area_id: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    field: "area_name",
  })
  area_name: string;

  @ForeignKey(() => AreaType)
  @Column({
    type: DataType.UUID,
    allowNull: false,
    field: "area_type",
  })
  area_type: string;

  @BelongsTo(() => AreaType, {
    foreignKey: "area_type",
    as: "areaType",
  })
  areaType: AreaType;

  @ForeignKey(() => AreaCategory)
  @Column({
    type: DataType.UUID,
    allowNull: false,
    field: "area_category",
  })
  area_category: string;

  @BelongsTo(() => AreaCategory, {
    foreignKey: "area_category",
    as: "areaCategory",
  })
  areaCategory: AreaCategory;

  @ForeignKey(() => Area)
  @Column({
    type: DataType.UUID,
    allowNull: true,
    field: "parent_area",
  })
  parent_area: string;

  @BelongsTo(() => Area, { foreignKey: "parent_area", as: "parentArea" })
  parentArea: Area;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
    field: "area_level",
  })
  area_level: number;

  @Column({
    type: DataType.ENUM(...Object.values(AreaStatusEnum)),
    allowNull: false,
    defaultValue: AreaStatusEnum.ACTIVE,
    field: "area_status",
  })
  area_status: AreaStatusEnum;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: "path",
  })
  path: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: "room_allocate",
  })
  roomAllocate: boolean;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: "area_image",
  })
  area_image: string | null;

  @CreatedAt
  @Column({
    field: "created_date",
  })
  created_date: Date;

  @UpdatedAt
  @Column({
    field: "last_updated",
  })
  last_updated: Date;

  // Relations
  @HasMany(() => Area, { foreignKey: "parent_area", as: "childAreas" })
  childAreas: Area[];

  @HasOne(() => Room, { foreignKey: "area_id", as: "room" })
  room: Room;
}
