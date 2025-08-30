import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateIf,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";
import { AreaStatusEnum } from "../area.entity";

export class CreateAreaDto {
  @ApiProperty({
    description: "Name of the area",
    example: "Building A - Floor 1",
  })
  @IsString()
  @IsNotEmpty()
  area_name: string;

  @ApiProperty({
    description: "UUID of the area type",
    example: "123e4567-e89b-12d3-a456-426614174000",
    format: "uuid",
  })
  @IsUUID()
  @IsNotEmpty()
  area_type: string;

  @ApiProperty({
    description: "UUID of the area category",
    example: "123e4567-e89b-12d3-a456-426614174001",
    format: "uuid",
  })
  @IsUUID()
  @IsNotEmpty()
  area_category: string;

  @ApiPropertyOptional({
    description: "UUID of the parent area (for hierarchical areas)",
    example: "123e4567-e89b-12d3-a456-426614174002",
    format: "uuid",
    nullable: true,
  })
  @IsOptional()
  @IsUUID()
  parent_area?: string;

  @ApiPropertyOptional({
    description: "Level of the area in hierarchy",
  })
  @IsOptional()
  area_level?: number;

  @ApiPropertyOptional({
    description: "Status of the area",
    enum: AreaStatusEnum,
    example: AreaStatusEnum.ACTIVE,
  })
  @IsOptional()
  @IsEnum(AreaStatusEnum)
  area_status?: AreaStatusEnum;

  @ApiPropertyOptional({
    description: "Toggle to allocate a room for this area",
    example: false,
  })
  @IsOptional()
  roomAllocate?: boolean;

  @ApiPropertyOptional({
    description: "Image URL for the area. Set to null to remove the image",
    example: "https://example.com/images/area.jpg",
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((o) => o.area_image !== null)
  @IsString()
  area_image?: string | null;
}

export class UpdateAreaDto extends PartialType(CreateAreaDto) {}

export class AreaQueryDto extends PageOptionsDto {
  // This DTO now only inherits from PageOptionsDto
  // All filter properties have been removed
}
