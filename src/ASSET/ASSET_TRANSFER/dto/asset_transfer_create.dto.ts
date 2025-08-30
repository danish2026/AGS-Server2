import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID, IsOptional } from "class-validator";

export class CreateAssetTransferDto {
  @ApiProperty({ example: "uuid" })
  @IsUUID()
  @IsNotEmpty()
  asset_id: string;

  @ApiProperty({ example: "uuid" })
  @IsUUID()
  @IsNotEmpty()
  from_location_id: string;

  @ApiProperty({ example: "uuid" })
  @IsUUID()
  @IsNotEmpty()
  to_location_id: string;

  @ApiProperty({ example: "uuid" })
  @IsUUID()
  @IsNotEmpty()
  moved_by: string;

  @ApiProperty({ example: "Moved for maintenance", required: false })
  @IsString()
  @IsOptional()
  remarks?: string;
}
