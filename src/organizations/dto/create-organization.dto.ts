import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsEnum,
  MaxLength,
} from "class-validator";

export class CreateOrganizationDto {
  @ApiProperty({
    example: "ORG001",
    description: "Unique organization code",
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;

  @ApiProperty({
    example: "Acme Corp",
    description: "Organization name",
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: "info@acme.com",
    description: "Organization email",
    maxLength: 100,
  })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(100)
  email: string;

  @ApiProperty({
    example: "+1234567890",
    description: "Organization phone",
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone: string;

  @ApiProperty({
    example: "Private",
    description: "Organization type",
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  type: string;

  @ApiProperty({
    example: "Active",
    enum: ["Active", "Inactive"],
    description: "Organization status",
  })
  @IsEnum(["Active", "Inactive"])
  status: "Active" | "Inactive";

  @ApiPropertyOptional({
    example: "123 Main St",
    description: "Organization address",
    maxLength: 255,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  address?: string;

  @ApiPropertyOptional({
    example: "https://acme.com",
    description: "Organization website",
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  website?: string;

  @ApiPropertyOptional({
    example: "John Doe",
    description: "Contact person",
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  contact_person?: string;

  @ApiPropertyOptional({
    example: "A leading provider of widgets.",
    description: "Description",
  })
  @IsString()
  @IsOptional()
  description?: string;
}
