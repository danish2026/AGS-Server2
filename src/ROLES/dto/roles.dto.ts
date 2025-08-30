// dto/create-role.dto.ts
import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from "class-validator";
import { PageOptionsDto } from "../../shared/dto/Page-Options-Dto";

export class CreateRoleDto {
  @ApiProperty({
    description: "Role name",
    example: "Admin",
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    description: "Role description",
    example: "Administrator with full access to all features",
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: "Indicates if the role is active",
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateRoleDto extends PartialType(CreateRoleDto) {}

export class QueryRoleDto extends PageOptionsDto {
  @ApiProperty({
    description: "Filter by active status",
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateRoleWithPermissionsDto {
  @ApiProperty({
    description: "Array of permission UUIDs to associate with the role",
    type: [String],
    format: "uuid",
    example: [
      "b07d01a1-5a0c-4a1e-94f7-2f4c2a4e1234",
      "e42f3212-43aa-42db-bbe9-1a3e80b6c999",
    ],
  })
  @IsArray()
  @IsString({ each: true })
  @IsUUID("4", { each: true })
  permissionIds: string[];

  @ApiProperty({
    description: "Name of the role",
    example: "Admin",
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: "Description of the role",
    example: "Has access to all admin features",
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: "Description of the role",
    example: "Has access to all admin features",
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateRoleWithPermissionsDto extends PartialType(
  CreateRoleWithPermissionsDto
) {}
