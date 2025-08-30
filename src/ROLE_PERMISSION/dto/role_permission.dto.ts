// dto/create-role-permission.dto.ts
import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  ArrayMinSize,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from "class-validator";
import { PageOptionsDto } from "../../shared/dto/Page-Options-Dto";

export class CreateRolePermissionDto {
  @ApiProperty({
    description: "Role ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsNotEmpty()
  @IsUUID(4)
  roleId: string;

  @ApiProperty({
    description: "Permission ID",
    example: "123e4567-e89b-12d3-a456-426614174001",
  })
  @IsNotEmpty()
  @IsUUID(4)
  permissionId: string;

  @ApiProperty({
    description: "Indicates if the role permission is active",
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateRolePermissionDto extends PartialType(
  CreateRolePermissionDto
) {}

export class QueryRolePermissionDto extends PageOptionsDto {
  @ApiProperty({
    description: "Filter by role ID",
    required: false,
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsUUID(4)
  roleId?: string;

  @ApiProperty({
    description: "Filter by permission ID",
    required: false,
    example: "123e4567-e89b-12d3-a456-426614174001",
  })
  @IsOptional()
  @IsUUID(4)
  permissionId?: string;

  @ApiProperty({
    description: "Filter by resource name",
    required: false,
    example: "users",
  })
  @IsOptional()
  @IsString()
  resource?: string;

  @ApiProperty({
    description: "Filter by action name",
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

export class BulkCreateRolePermissionDto {
  @ApiProperty({
    description: "Role ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsNotEmpty()
  @IsUUID(4)
  roleId: string;

  @ApiProperty({
    description: "Array of Permission IDs",
    example: [
      "123e4567-e89b-12d3-a456-426614174001",
      "123e4567-e89b-12d3-a456-426614174002",
    ],
    type: [String],
  })
  @IsNotEmpty()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @IsUUID(4, { each: true })
  permissionIds: string[];
}
