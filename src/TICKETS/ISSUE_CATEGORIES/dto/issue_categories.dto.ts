import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsUUID, IsOptional, IsString, IsBoolean } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateIssueCategoryDto {
  @ApiProperty({ description: "Category name" })
  @IsString()
  name: string;

  @ApiProperty({ description: "Description", required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: "Parent category ID", required: false })
  @IsOptional()
  @IsUUID()
  parent_id?: string;

  @ApiProperty({ description: "Is active", required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateIssueCategoryDto extends PartialType(
  CreateIssueCategoryDto
) {}

export class QueryIssueCategoryDto extends PageOptionsDto {
  @ApiProperty({ description: "Name", required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: "Parent category ID", required: false })
  @IsOptional()
  @IsUUID()
  parent_id?: string;

  @ApiProperty({ description: "Is active", required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
