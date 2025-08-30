// dto/create-permission.dto.ts
import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  IsArray,
  ArrayNotEmpty,
} from "class-validator";
import { PageOptionsDto } from "../../shared/dto/Page-Options-Dto";

export class CreatePermissionDto {
  @ApiProperty({
    description: "Resource that permission applies to",
    example: "users",
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  resource: string;

  @ApiProperty({
    description: "Action that can be performed on the resource",
    example: "create",
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  action: string;

  @ApiProperty({
    description: "Permission description",
    example: "Allows creating new users",
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: "Indicates if the permission is active",
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePermissionDto extends PartialType(CreatePermissionDto) {}

export class QueryPermissionDto extends PageOptionsDto {
  @ApiProperty({
    description: "Filter by resource",
    required: false,
    example: "users",
  })
  @IsOptional()
  @IsString()
  resource?: string;

  @ApiProperty({
    description: "Filter by action",
    required: false,
    example: "create",
  })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiProperty({
    description: "Filter by active status",
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateMultiplePermissionsDto {
  @ApiProperty({
    description: "Resource that permission applies to",
    example: "dashboard",
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  resource: string;

  @ApiProperty({
    description: "Actions that can be performed on the resource",
    example: ["view", "edit"],
    type: [String],
  })
  @IsNotEmpty()
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @MaxLength(255, { each: true })
  action: string[];

  @ApiProperty({
    description: "Permission description",
    example: "Allows viewing or editing dashboard",
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: "Indicates if the permission is active",
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
