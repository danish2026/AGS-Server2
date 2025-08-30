import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsOptional, IsUUID, IsDate } from "class-validator";

export class UpdatePartReplacementLogDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  log_id?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  part_id?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  old_serial?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  new_serial?: string;

  @ApiPropertyOptional()
  @IsDate()
  @IsOptional()
  replaced_on?: Date;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  replaced_by?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  reason?: string;
} 