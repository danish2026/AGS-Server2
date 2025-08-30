import { ApiProperty, PartialType } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsDate, IsOptional, IsString, IsUUID } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateContractWarrantyDto {
  @ApiProperty({ description: "Contract ID" })
  @IsOptional()
  @IsUUID()
  contract_id: string;

  @ApiProperty({ description: "Asset ID (optional)" })
  @IsOptional()
  @IsUUID()
  asset_id?: string;

  @ApiProperty({ description: "Coverage details" })
  @IsString()
  coverage_details: string;

  @ApiProperty({ description: "Start date" })
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  start_date: Date;

  @ApiProperty({ description: "end date" })
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  end_date: Date;

  @ApiProperty({ description: "Notes", required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateContractWarrantyDto extends PartialType(
  CreateContractWarrantyDto
) {}

export class QueryContractWarrantyDto extends PageOptionsDto {
  @ApiProperty({ description: "Filter by contract ID", required: false })
  @IsOptional()
  @IsUUID()
  contract_id?: number;

  @ApiProperty({ description: "Filter by asset ID", required: false })
  @IsOptional()
  @IsUUID()
  asset_id?: string;

  @ApiProperty({ description: "Start date", required: false })
  @IsDate()
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  start_date: Date;

  @ApiProperty({ description: "end date", required: false })
  @IsOptional()
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  end_date: Date;
}
