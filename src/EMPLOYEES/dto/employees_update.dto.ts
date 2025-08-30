import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Matches,
  MinLength,
  ValidateIf,
} from "class-validator";

export class UpdateEmployeeDto {
  // Personal Information
  @ApiPropertyOptional({ example: "John" })
  @IsString()
  @IsOptional()
  first_name?: string;

  @ApiPropertyOptional({ example: "Middle" })
  @IsString()
  @IsOptional()
  middle_name?: string;

  @ApiPropertyOptional({ example: "Doe" })
  @IsString()
  @IsOptional()
  last_name?: string;

  @ApiPropertyOptional({ example: "john.doe@example.com" })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: "+1234567890" })
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ example: "1990-01-01" })
  @IsDate()
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  date_of_birth?: Date;

  @ApiPropertyOptional({ enum: ["male", "female", "other"], example: "male" })
  @IsEnum(["male", "female", "other"])
  @IsOptional()
  gender?: string;

  // Address Information
  @ApiPropertyOptional({ example: "123 Main St" })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ example: "New York" })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ example: "NY" })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({ example: "10001" })
  @IsString()
  @IsOptional()
  zip_code?: string;

  @ApiPropertyOptional({ example: "USA" })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: "Experienced software developer" })
  @IsString()
  @IsOptional()
  bio?: string;

  // Employment Information
  @ApiPropertyOptional({ example: "EMP-001" })
  @IsString()
  @IsOptional()
  employee_code?: string;

  @ApiPropertyOptional({ example: "2023-01-01" })
  @IsDate()
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  joining_date?: Date;

  @ApiPropertyOptional({ example: "full-time" })
  @IsString()
  @IsOptional()
  employment_type?: string;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;

  // Professional Details
  @ApiPropertyOptional({ example: "BSc Computer Science" })
  @IsString()
  @IsOptional()
  qualification?: string;

  @ApiPropertyOptional({ example: 5 })
  @IsNumber()
  @IsOptional()
  experience_years?: number;

  @ApiPropertyOptional({ example: 75000 })
  @IsNumber()
  @IsOptional()
  salary?: number;

  // Financial Information
  @ApiPropertyOptional({ example: "1234567890" })
  @IsString()
  @IsOptional()
  bank_account_number?: string;

  @ApiPropertyOptional({ example: "ABCD1234567" })
  @IsString()
  @IsOptional()
  ifsc_code?: string;

  @ApiPropertyOptional({ example: "ABCDE1234F" })
  @IsString()
  @IsOptional()
  pan_number?: string;

  // Additional Information
  @ApiPropertyOptional({ example: "http://example.com/photo.jpg" })
  @IsString()
  @IsOptional()
  photo_url?: string;

  @ApiPropertyOptional({ example: "+1987654320" })
  @IsString()
  @IsOptional()
  emergency_contact?: string;

  // System User Fields
  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  isSystemUser?: boolean;

  @ApiPropertyOptional({ example: "securePassword123!" })
  @ValidateIf((o) => o.isSystemUser === true)
  @IsString()
  @MinLength(8)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    {
      message:
        "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character",
    }
  )
  @IsOptional()
  password?: string;

  @ApiPropertyOptional({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @ValidateIf((o) => o.isSystemUser === true)
  @IsString()
  @IsOptional()
  role_id?: string;
}
