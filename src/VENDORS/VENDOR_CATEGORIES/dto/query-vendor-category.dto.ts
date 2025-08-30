import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsNumber } from "class-validator";

export class QueryVendorCategoryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vendor_category_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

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