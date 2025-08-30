import { ApiProperty } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsOptional,
  IsDateString,
} from "class-validator";

export class CreateAssetMovementHistoryDto {
  @ApiProperty({ example: "uuid" })
  @IsUUID()
  @IsNotEmpty()
  asset_id: string;

  @ApiProperty({ example: "Warehouse A" })
  @IsString()
  @IsNotEmpty()
  from_location: string;

  @ApiProperty({ example: "Warehouse B" })
  @IsString()
  @IsNotEmpty()
  to_location: string;

  @ApiProperty({ example: "uuid" })
  @IsUUID()
  @IsNotEmpty()
  moved_by: string;

  @ApiProperty({ example: "2024-06-01T12:00:00Z" })
  @IsNotEmpty()
  movement_date: any;

  @ApiProperty({ example: "Moved for maintenance", required: false })
  @IsString()
  @IsOptional()
  reason?: string;
}
