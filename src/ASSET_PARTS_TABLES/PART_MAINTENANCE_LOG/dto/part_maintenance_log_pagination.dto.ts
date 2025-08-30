import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsEnum, IsUUID, IsDate } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class PartMaintenanceLogPaginationDto extends PageOptionsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  part_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  checklist_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(["Manual", "Scheduled"])
  maintenance_type?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  performed_by?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(["Passed", "Issue Found"])
  status?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  performed_on_from?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  performed_on_to?: Date;
} 