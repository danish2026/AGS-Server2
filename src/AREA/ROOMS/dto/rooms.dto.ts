import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";
import { RoomStatusEnum } from "../room.entity";


export class CreateRoomDto {
  @ApiProperty({
    description: "Name of the room",
    example: "Room 101",
  })
  @IsString()
  @IsNotEmpty()
  room_name: string;

  @ApiProperty({
    description: "UUID of the area this room belongs to",
    example: "123e4567-e89b-12d3-a456-426614174000",
    format: "uuid",
  })
  @IsUUID()
  @IsNotEmpty()
  area_id: string;

  @ApiPropertyOptional({
    description: "Status of the room",
    enum: RoomStatusEnum,
    example: RoomStatusEnum.ACTIVE,
  })
  @IsOptional()
  @IsEnum(RoomStatusEnum)
  room_status?: RoomStatusEnum;

  @ApiPropertyOptional({
    description: "Description of the room",
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateRoomDto extends PartialType(CreateRoomDto) {}

export class RoomQueryDto extends PageOptionsDto {
  // area_id and room_status removed for allocated endpoint
} 