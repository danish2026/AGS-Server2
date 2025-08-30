import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class UpdateAssetDto {
  @ApiPropertyOptional({ example: "Unique asset code" })
  @IsOptional()
  @IsString()
  asset_code?: string;

  @ApiPropertyOptional({ example: "Asset Name" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: "UUID of category" })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiPropertyOptional({ example: "Serial number" })
  @IsOptional()
  @IsString()
  serial_number?: string;

  @ApiPropertyOptional({ example: "Model number" })
  @IsOptional()
  @IsString()
  model_number?: string;

  @ApiPropertyOptional({ example: "Manufacturer" })
  @IsOptional()
  @IsString()
  manufacturer?: string;

  @ApiPropertyOptional({ example: "2024-01-01" })
  @IsOptional()
  @IsDateString()
  purchase_date?: string;

  @ApiPropertyOptional({ example: "2025-01-01" })
  @IsOptional()
  @IsDateString()
  warranty_expiry?: string;

  @ApiPropertyOptional({ example: "UUID of user/employee" })
  @IsOptional()
  @IsUUID()
  assigned_to?: string;

  @ApiPropertyOptional({ example: "UUID of location/area" })
  @IsOptional()
  @IsUUID()
  location_id?: string;

  @ApiPropertyOptional({ example: "UUID of vendor" })
  @IsOptional()
  @IsUUID()
  vendor_id?: string;

  @ApiPropertyOptional({
    enum: ["Active", "Under Maintenance", "Standby", "Retired"],
    example: "Active",
  })
  @IsOptional()
  @IsEnum(["Active", "Under Maintenance", "Standby", "Retired"])
  status?: string;

  @ApiPropertyOptional({ example: 1000.5 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  current_value?: number;

  @ApiPropertyOptional({ example: "Model" })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ example: "Condition" })
  @IsOptional()
  @IsString()
  condition?: string;

  @ApiPropertyOptional({ example: "Warranty info" })
  @IsOptional()
  @IsString()
  warranty?: string;

  @ApiPropertyOptional({ example: "2024-01-01" })
  @IsOptional()
  installed_date?: string;

  @ApiPropertyOptional({ example: "2024-01-01" })
  @IsOptional()
  start_operation_date?: string;

  @ApiPropertyOptional({ example: "Some notes about the asset" })
  @IsOptional()
  @IsString()
  notes?: string;
}
