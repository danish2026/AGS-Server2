import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsOptional, IsString } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateAreaCategoryDto {
  @IsString()
  @ApiProperty()
  category_name: string;

  @IsString()
  @IsOptional()
  @ApiProperty()
  category_description?: string;

  @IsInt()
  @IsOptional()
  @ApiProperty()
  sort_order?: number;

  @IsBoolean()
  @IsOptional()
  @ApiProperty()
  is_active?: boolean;
}

export class UpdateAreaCategoryDto extends PartialType(CreateAreaCategoryDto) {}

export class QueryAreaCategoryDto extends PageOptionsDto {}
