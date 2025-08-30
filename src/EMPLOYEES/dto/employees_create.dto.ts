import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsPhoneNumber,
  IsDateString,
  IsEnum,
  IsBoolean,
  IsOptional,
  IsNumber,
  MinLength,
  ValidateIf,
  Matches,
  IsDate,
} from "class-validator";

export class CreateEmployeeDto {
  // Personal Information
  @ApiProperty({ example: "John" })
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @ApiPropertyOptional({ example: "Middle" })
  @IsString()
  @IsOptional()
  middle_name?: string;

  @ApiProperty({ example: "Doe" })
  @IsString()
  @IsNotEmpty()
  last_name: string;

  @ApiProperty({ example: "john.doe@example.com" })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: "+1234567890" })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: "1990-01-01" })
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  date_of_birth: Date;

  @ApiProperty({ enum: ["male", "female", "other"], example: "male" })
  @IsEnum(["male", "female", "other"])
  @IsNotEmpty()
  gender: string;

  // Address Information
  @ApiProperty({ example: "123 Main St" })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: "New York" })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: "NY" })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: "10001" })
  @IsString()
  @IsNotEmpty()
  zip_code: string;

  @ApiProperty({ example: "USA" })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiPropertyOptional({ example: "Experienced software developer" })
  @IsString()
  @IsOptional()
  bio?: string;

  // Employment Information
  @ApiProperty({ example: "EMP-001" })
  @IsString()
  @IsNotEmpty()
  employee_code: string;

  @ApiProperty({ example: "2023-01-01" })
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  joining_date: Date;

  @ApiProperty({ example: "full-time" })
  @IsString()
  @IsNotEmpty()
  employment_type: string;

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
