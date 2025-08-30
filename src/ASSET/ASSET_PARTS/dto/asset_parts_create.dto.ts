import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsDate,
  IsEnum,
  IsNumber,
  IsDateString,
} from "class-validator";

export class CreateAssetPartDto {
  @ApiProperty({ example: "Unique asset code" })
  @IsString()
  part_code: string;

  @ApiProperty()
  @IsUUID()
  asset_id: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  parent_part_id?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  part_name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  part_type: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  serial_number: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  model_number: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  manufacturer?: string;

  @ApiPropertyOptional()
  // @IsUUID()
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

  @ApiProperty({ enum: ["Active", "Faulty", "Replaced", "Retired"] })
  @IsEnum(["Active", "Faulty", "Replaced", "Retired"])
  status: string;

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
  @IsDateString()
  purchase_date?: string;

  @ApiPropertyOptional({ example: "2024-01-01" })
  @IsOptional()
  @IsDateString()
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
