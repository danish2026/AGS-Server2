import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsBoolean,
  IsOptional,
  IsNumber,
  IsUUID,
  MaxLength,
  IsIn,
} from "class-validator";

export class CreateDepartmentDto {
  // Core Department Information
  @ApiProperty({
    example: "HR",
    description: "Unique department code",
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  dept_code: string;

  @ApiProperty({
    example: "Human Resources",
    description: "Department name",
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  dept_name: string;

  @ApiPropertyOptional({
    example: "Manages human resources and employee relations",
    description: "Detailed description of the department",
  })
  @IsString()
  @IsOptional()
  dept_description?: string;

  // Hierarchical Structure
  @ApiPropertyOptional({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Parent department ID for hierarchical structure",
  })
  @IsOptional()
  @IsUUID()
  parent_dept_id?: string;

  @ApiPropertyOptional({
    example: "550e8400-e29b-41d4-a716-446655440001",
    description: "Employee ID of the department head",
  })
  @IsOptional()
  @IsUUID()
  dept_head_id?: string;

  // Contact Information
  @ApiPropertyOptional({
    example: "John Smith",
    description: "Primary contact person for the department",
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  contact_person?: string;

  @ApiPropertyOptional({
    example: "hr@company.com",
    description: "Department contact email",
  })
  @IsEmail()
  @IsOptional()
  @MaxLength(100)
  contact_email?: string;

  @ApiPropertyOptional({
    example: "+1234567890",
    description: "Department contact phone number",
    maxLength: 20,
  })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  contact_phone?: string;

  // Location Information
  @ApiPropertyOptional({
    example: "Building A",
    description: "Building identifier where department is located",
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  building_id?: string;

  @ApiPropertyOptional({
    example: "Floor 3, Wing A, 123 Business Park",
    description: "Physical address of the department",
  })
  @IsString()
  @IsOptional()
  physical_address?: string;

  @ApiPropertyOptional({
    example: "NYC-01",
    description: "Location code for the department",
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  location_code?: string;

  // Operational Information
  @ApiPropertyOptional({
    example: 25,
    description: "Number of employees in the department",
    default: 0,
  })
  @IsNumber()
  @IsOptional()
  employee_count?: number;

  @ApiPropertyOptional({
    example: "9:00 AM - 6:00 PM",
    description: "Department operational hours",
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  operational_hours?: string;

  @ApiPropertyOptional({
    example: "Administrative",
    description: "Type/Category of the department",
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  dept_type?: string;

  // Status Information
  @ApiPropertyOptional({
    example: true,
    description: "Whether the department is active",
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;

  @ApiPropertyOptional({
    example: "ACTIVE",
    description: "Department status",
    enum: ["ACTIVE", "INACTIVE", "SUSPENDED"],
    default: "ACTIVE",
  })
  @IsString()
  @IsOptional()
  @IsIn(["ACTIVE", "INACTIVE", "SUSPENDED"])
  @MaxLength(20)
  status?: string;

  // System Fields (usually handled by the system, but can be optionally provided)
  @ApiPropertyOptional({
    example: "550e8400-e29b-41d4-a716-446655440002",
    description: "ID of the user creating this department",
  })
  @IsOptional()
  @IsUUID()
  created_by?: string;

  @ApiPropertyOptional({
    example: "550e8400-e29b-41d4-a716-446655440002",
    description: "ID of the user last modifying this department",
  })
  @IsOptional()
  @IsUUID()
  modified_by?: string;
}
