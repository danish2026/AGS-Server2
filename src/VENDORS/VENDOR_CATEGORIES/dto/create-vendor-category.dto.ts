import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class CreateVendorCategoryDto {
  @ApiProperty({ example: "IT Services" })
  @IsString()
  category_name: string;

  @ApiPropertyOptional({ example: "Vendors providing IT and software support" })
  @IsString()
  @IsOptional()
  description?: string;
} 