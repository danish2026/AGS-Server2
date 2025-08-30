import { ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  IsNumber,
  IsDateString,
} from "class-validator";

export class UpdateAssetPartDto {
  @ApiPropertyOptional({ example: "Unique asset code" })
  @IsString()
  part_code: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  asset_id?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  parent_part_id?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  part_name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  part_type?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  serial_number?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  model_number?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  manufacturer?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  vendor_id?: string;

  @ApiPropertyOptional()
  @IsDate()
  @IsOptional()
  install_date?: Date;

  @ApiPropertyOptional()
  @IsDate()
  @IsOptional()
  warranty_expiry?: Date;

  @ApiPropertyOptional({ enum: ["Active", "Faulty", "Replaced", "Retired"] })
  @IsEnum(["Active", "Faulty", "Replaced", "Retired"])
  @IsOptional()
  status?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  assigned_to?: string;

  @ApiPropertyOptional({ example: 1000.5 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  current_value?: number;

  @ApiPropertyOptional({ example: "Good" })
  @IsOptional()
  @IsString()
  condition?: string;

  @ApiPropertyOptional({ example: "2 years" })
  @IsOptional()
  @IsString()
  warranty?: string;

  @ApiPropertyOptional({ example: "2024-01-01" })
  @IsOptional()
  purchase_date?: string;

  @ApiPropertyOptional({ example: "2024-01-01" })
  @IsOptional()
  start_operation_date?: string;

  @ApiPropertyOptional({ example: "Some notes about the part" })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: "https://example.com/image.jpg" })
  @IsOptional()
  @IsString()
  image_url?: string;
}
