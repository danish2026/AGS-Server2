import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class CreateVendorDto {
  @ApiProperty({ example: "Acme Corp" })
  @IsString()
  business_name: string;

  @ApiPropertyOptional({ example: "123456789" })
  @IsString()
  @IsOptional()
  tax_id?: string;

  @ApiPropertyOptional({ example: "REG-2023-001" })
  @IsString()
  @IsOptional()
  registration_no?: string;

  @ApiPropertyOptional({ example: "John Doe" })
  @IsString()
  @IsOptional()
  contact_person?: string;

  @ApiPropertyOptional({ example: "contact@acme.com" })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: "+1234567890" })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ example: "123 Main St, City, Country" })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsBoolean()
  @IsOptional()
  is_blacklisted?: boolean;

  @ApiPropertyOptional({ example: "Reason for blacklisting the vendor" })
  @IsString()
  @IsOptional()
  blacklisted_reason?: string;

  @ApiPropertyOptional({
    example: "Reason for removing blacklisting the vendor",
  })
  @IsString()
  @IsOptional()
  remove_blacklisted_reason?: string;

  @ApiPropertyOptional({
    description: "Array of asset category IDs",
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true, message: "Each category ID must be a valid UUID" })
  category_ids?: string[];
}
