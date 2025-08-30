import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsOptional, IsUUID, IsDate } from "class-validator";

export class CreatePartReplacementLogDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  log_id?: string;

  @ApiProperty()
  @IsUUID()
  part_id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  old_serial: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  new_serial: string;

  @ApiProperty()
  @IsDate()
  replaced_on: Date;

  @ApiProperty()
  @IsUUID()
  replaced_by: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  reason?: string;
} 