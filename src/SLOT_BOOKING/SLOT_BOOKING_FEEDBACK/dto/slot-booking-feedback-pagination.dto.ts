import { ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEnum,
  IsOptional,
  IsUUID,
  IsDateString,
  IsBoolean,
  IsNumber,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";
import { FeedbackStatus } from "../slot-booking-feedback.entity";

export class SlotBookingFeedbackPaginationDto extends PageOptionsDto {
  @ApiPropertyOptional({
    description: "Filter by booking ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsUUID()
  booking_id?: string;

  @ApiPropertyOptional({
    description: "Filter by student ID",
    example: "123e4567-e89b-12d3-a456-426614174001",
  })
  @IsOptional()
  @IsUUID()
  student_id?: string;

  @ApiPropertyOptional({
    description: "Filter by feedback status",
    enum: FeedbackStatus,
    example: FeedbackStatus.SUBMITTED,
  })
  @IsOptional()
  @IsEnum(FeedbackStatus)
  status?: FeedbackStatus;

  @ApiPropertyOptional({
    description: "Filter by creation date from",
    example: "2024-01-01",
  })
  @IsOptional()
  @IsDateString()
  created_from?: string;

  @ApiPropertyOptional({
    description: "Filter by creation date to",
    example: "2024-12-31",
  })
  @IsOptional()
  @IsDateString()
  created_to?: string;

  @ApiPropertyOptional({
    description: "Minimum average rating filter",
    example: 3.5,
  })
  @IsOptional()
  min_rating?: number;

  @ApiPropertyOptional({
    description: "Maximum average rating filter",
    example: 5.0,
  })
  @IsOptional()
  max_rating?: number;

  @ApiPropertyOptional({
    description: "Search by student name",
    example: "John Doe",
  })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    description: "Filter by is_initial_feedback",
  })
  @IsOptional()
  @IsBoolean()
  is_initial_feedback?: boolean;

  @ApiPropertyOptional({
    description: "overall-experience",
  })
  @IsOptional()
  @IsNumber()
  overall_experience?: number;
}
