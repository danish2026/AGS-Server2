import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString, IsUUID } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export enum AssetStatus {
  ACTIVE = "Active",
  UNDER_MAINTENANCE = "Under Maintenance",
  STANDBY = "Standby",
  RETIRED = "Retired",
}

export class AssetPaginationDto extends PageOptionsDto {
  @ApiProperty({
    required: false,
    enum: AssetStatus,
    description: "Filter assets by status",
  })
  @IsOptional()
  @IsEnum(AssetStatus)
  status?: AssetStatus;

  @ApiProperty({
    required: false,
    description: "Filter assets by tag code",
  })
  @IsOptional()
  @IsString()
  asset_code?: string;

  @ApiProperty({
    required: false,
    description: "Filter assets by assigned employee ID",
  })
  @IsOptional()
  @IsString()
  assigned_to?: string;

  @ApiProperty({
    required: false,
    description: "Filter assets by vendor ID",
  })
  @IsOptional()
  @IsString()
  vendor_id?: string;

  @ApiProperty({
    required: false,
    description: "Filter assets by category ID",
  })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiProperty({
    required: false,
    description: "Filter assets by location ID",
  })
  @IsOptional()
  @IsUUID()
  location_id?: string;

  @ApiProperty({
    required: false,
    description: "Filter assets by warranty",
  })
  @IsOptional()
  @IsString()
  warranty?: string;

  @ApiProperty({
    required: false,
    description: "Filter assets by installed date",
  })
  @IsOptional()
  @IsString()
  installed_date?: string;

  @ApiProperty({
    required: false,
    description: "Filter assets by start operation date",
  })
  @IsOptional()
  @IsString()
  start_operation_date?: string;

  @ApiProperty({
    description: "1=assigned, 2=unassigned",
    required: false,
    enum: [1, 2],
  })
  @IsOptional()
  assigned?: number;
}
