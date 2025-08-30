// dto/student-details.dto.ts
import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";
import { PageOptionsDto } from "../../shared/dto/Page-Options-Dto";

export class CreateStudentDetailsDto {
  @ApiProperty({
    description: "Student ID",
    example: "STU001",
  })
  @IsNotEmpty()
  @IsString()
  student_id: string;

  @ApiProperty({
    description: "Full name of the student",
    example: "John Doe",
  })
  @IsNotEmpty()
  @IsString()
  full_name: string;

  @ApiProperty({
    description: "Father's phone number",
    example: "+1234567890",
  })
  @IsNotEmpty()
  @IsString()
  father_phone: string;

  @ApiProperty({
    description: "Mother's phone number",
    example: "+1234567891",
  })
  @IsNotEmpty()
  @IsString()
  mother_number: string;

  @ApiProperty({
    description: "Father's email address",
    example: "father@example.com",
  })
  @IsOptional()
  @IsEmail()
  father_email?: string;

  @ApiProperty({
    description: "Mother's email address",
    example: "mother@example.com",
  })
  @IsOptional()
  @IsEmail()
  mother_email?: string;

  @ApiProperty({
    description: "Arabic name of the student",
    example: "John Doe",
  })
  @IsOptional()
  @IsString()
  arabic_name?: string;

  @ApiProperty({
    description: "Student's grade",
    example: "10th Grade",
  })
  @IsNotEmpty()
  @IsString()
  grade: string;
}

export class UpdateStudentDetailsDto extends PartialType(
  CreateStudentDetailsDto
) {}

export class QueryStudentDetailsDto extends PageOptionsDto {
  @ApiProperty({
    description: "Filter by student ID",
    required: false,
    example: "STU001",
  })
  @IsOptional()
  @IsString()
  student_id?: string;

  @ApiProperty({
    description: "Filter by full name",
    required: false,
    example: "John Doe",
  })
  @IsOptional()
  @IsString()
  full_name?: string;

  @ApiProperty({
    description: "Filter by grade",
    required: false,
    example: "10th Grade",
  })
  @IsOptional()
  @IsString()
  grade?: string;

  @ApiProperty({
    description: "Filter by father's phone",
    required: false,
    example: "+1234567890",
  })
  @IsOptional()
  @IsString()
  father_phone?: string;

  @ApiProperty({
    description: "Filter by mother's phone",
    required: false,
    example: "+1234567891",
  })
  @IsOptional()
  @IsString()
  mother_number?: string;
}
