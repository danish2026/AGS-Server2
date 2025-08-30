import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsOptional, IsUUID, IsDate, IsEnum } from "class-validator";

export class UpdatePartMaintenanceLogDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  log_id?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  part_id?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  checklist_id?: string;

  @ApiPropertyOptional({ enum: ["Manual", "Scheduled"] })
  @IsEnum(["Manual", "Scheduled"])
  @IsOptional()
  maintenance_type?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  performed_by?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  remarks?: string;

  @ApiPropertyOptional({ enum: ["Passed", "Issue Found"] })
  @IsEnum(["Passed", "Issue Found"])
  @IsOptional()
  status?: string;

  @ApiPropertyOptional()
  @IsDate()
  @IsOptional()
  performed_on?: Date;
} 