import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  MaxLength,
  IsBoolean,
} from "class-validator";

export class CreateSlotBookingFeedbackDto {
  @ApiProperty({
    description: "Slot booking ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  @IsNotEmpty()
  booking_id: string;

  @ApiPropertyOptional({
    description: "Student ID (optional if derived from booking)",
    example: "123e4567-e89b-12d3-a456-426614174001",
  })
  @IsOptional()
  @IsUUID()
  student_id?: string;

  @ApiProperty({
    description: "Overall experience rating (1-5)",
    minimum: 1,
    maximum: 5,
    example: 4,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  overall_experience: number;

  @ApiProperty({
    description: "Service team rating (1-5)",
    minimum: 1,
    maximum: 5,
    example: 5,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  service_team: number;

  @ApiProperty({
    description: "Waiting time satisfaction rating (1-5)",
    minimum: 1,
    maximum: 5,
    example: 3,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  waiting_time: number;

  @ApiProperty({
    description: "Appointment system rating (1-5)",
    minimum: 1,
    maximum: 5,
    example: 4,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  appointment_system: number;

  @ApiPropertyOptional({
    description: "Additional comments and suggestions",
    maxLength: 2000,
    example:
      "The service was excellent, but the waiting area could be improved.",
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  additional_comments?: string;

  @ApiPropertyOptional({
    description: "IP address of the submitter",
    example: "192.168.1.1",
  })
  @IsOptional()
  @IsString()
  submitted_ip?: string;

  @ApiPropertyOptional({
    description: "User agent of the submitter",
    example: "Mozilla/5.0...",
  })
  @IsOptional()
  @IsString()
  user_agent?: string;

  @ApiPropertyOptional({
    description: "Is initial feedback",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  is_initial_feedback?: boolean;
}
