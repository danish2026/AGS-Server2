import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  Table,
  UpdatedAt,
} from "sequelize-typescript";
import { Area } from "../AREAS/area.entity";

export enum RoomStatusEnum {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  AVAILABLE = "AVAILABLE",
  OCCUPIED = "OCCUPIED",
  BLOCKED = "BLOCKED",
  MAINTENANCE = "MAINTENANCE",
  RESERVED = "RESERVED",
  CLEANING = "CLEANING",
}

@Table({
  tableName: "ROOM",
  timestamps: true,
})
export class Room extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    field: "room_id",
  })
  room_id: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    field: "room_name",
  })
  room_name: string;

  @ForeignKey(() => Area)
  @Column({
    type: DataType.UUID,
    allowNull: false,
    field: "area_id",
  })
  area_id: string;

  @BelongsTo(() => Area, {
    foreignKey: "area_id",
    as: "area",
  })
  area: Area;

  @Column({
    type: DataType.ENUM(...Object.values(RoomStatusEnum)),
    allowNull: false,
    defaultValue: RoomStatusEnum.ACTIVE,
    field: "room_status",
  })
  room_status: RoomStatusEnum;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: "description",
  })
  description: string;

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
} 