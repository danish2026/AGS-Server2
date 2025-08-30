import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

export class QueryVendorDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  vendor_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  business_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tax_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  registration_no?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contact_person?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  is_blacklisted?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  blacklisted_reason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remove_blacklisted_reason?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  page?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  take?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  skip?: number;

  @ApiPropertyOptional({ example: "created_at" })
  @IsOptional()
  @IsString()
  order?: string;

  @ApiPropertyOptional({ example: "search term" })
  @IsOptional()
  @IsString()
  search?: string;
}
