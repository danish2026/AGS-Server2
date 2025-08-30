import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsOptional, IsUUID, IsDate, IsEnum } from "class-validator";

export class CreatePartMaintenanceLogDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  log_id?: string;

  @ApiProperty()
  @IsUUID()
  part_id: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  checklist_id?: string;

  @ApiProperty({ enum: ["Manual", "Scheduled"] })
  @IsEnum(["Manual", "Scheduled"])
  maintenance_type: string;

  @ApiProperty()
  @IsUUID()
  performed_by: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  remarks?: string;

  @ApiProperty({ enum: ["Passed", "Issue Found"] })
  @IsEnum(["Passed", "Issue Found"])
  status: string;

  @ApiProperty()
  @IsDate()
  performed_on: Date;
} 