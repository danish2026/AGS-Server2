import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";
import { SecurityLevelEnum } from "../area_type.entity";

export class CreateAreaTypeDto {
  @IsString()
  @ApiProperty()
  type_name: string;

  @IsString()
  @IsUUID()
  @ApiProperty()
  category_id: string;

  @IsString()
  @IsOptional()
  @ApiProperty()
  type_description?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty()
  requires_manager?: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiProperty()
  allows_visitors?: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiProperty()
  has_capacity?: boolean;

  @IsEnum(SecurityLevelEnum)
  @IsOptional()
  @ApiProperty()
  security_level?: SecurityLevelEnum;

  @IsInt()
  @IsOptional()
  @ApiProperty()
  sort_order?: number;

  @IsBoolean()
  @IsOptional()
  @ApiProperty()
  is_active?: boolean;
}

export class UpdateAreaTypeDto extends PartialType(CreateAreaTypeDto) {}

export class QueryAreaTypeDto extends PageOptionsDto {
  @ApiPropertyOptional({ description: "Filter by category ID" })
  @IsString()
  @IsUUID()
  @IsOptional()
  category_id?: string;

  @ApiPropertyOptional({ description: "Filter by security level" })
  @IsEnum(SecurityLevelEnum)
  @IsOptional()
  security_level?: SecurityLevelEnum;

  @ApiPropertyOptional({ description: "Filter by requires manager" })
  @Type(() => Boolean)
  @IsBoolean()
  @IsOptional()
  requires_manager?: boolean;

  @ApiPropertyOptional({ description: "Filter by allows visitors" })
  @Type(() => Boolean)
  @IsBoolean()
  @IsOptional()
  allows_visitors?: boolean;

  @ApiPropertyOptional({ description: "Filter by has capacity" })
  @Type(() => Boolean)
  @IsBoolean()
  @IsOptional()
  has_capacity?: boolean;

  @ApiPropertyOptional({ description: "Filter by active status" })
  @Type(() => Boolean)
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}
