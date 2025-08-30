import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsUUID,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";
import { BookingType } from "../slot-booking.entity";
import { BookingStatus } from "../slot-booking.entity";

export class CreateSlotBookingDto {
  @ApiProperty({ description: "Student ID" })
  @IsString()
  @IsNotEmpty()
  student_id: string;

  @ApiProperty({ description: "Phone number", required: false })
  @IsOptional()
  @IsString()
  phone_number?: string;

  @ApiProperty({ description: "Email address", required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: "Slot ID" })
  @IsOptional()
  slot_id: string;

  @ApiProperty({
    description: "Booking type",
    enum: BookingType,
    example: BookingType.NEW,
    required: false,
  })
  @IsOptional()
  @IsEnum(BookingType)
  type?: BookingType;

  @ApiProperty({ description: "Booking type", required: false })
  @IsOptional()
  @IsBoolean()
  is_on_gate_booking?: boolean;

  @ApiProperty({ description: "Booking type", required: false })
  @IsOptional()
  student_info?: string;

  @ApiProperty({ description: "From", required: false })
  @IsOptional()
  from?: string;
}

export class UpdateSlotBookingDto extends PartialType(CreateSlotBookingDto) {}

export class QuerySlotBookingDto extends PageOptionsDto {
  @ApiProperty({ description: "Student ID", required: false })
  @IsOptional()
  @IsString()
  student_id?: string;

  @ApiProperty({ description: "Student name", required: false })
  @IsOptional()
  @IsString()
  student_name?: string;

  @ApiProperty({ description: "Parent name", required: false })
  @IsOptional()
  @IsString()
  parent_name?: string;

  @ApiProperty({ description: "Phone number", required: false })
  @IsOptional()
  @IsString()
  phone_number?: string;

  @ApiProperty({ description: "Email address", required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: "Slot ID", required: false })
  @IsOptional()
  @IsUUID()
  slot_id?: string;

  @ApiProperty({
    description: "Booking type filter",
    enum: BookingType,
    required: false,
  })
  @IsOptional()
  @IsEnum(BookingType)
  type?: BookingType;

  @ApiProperty({
    description: "Booking status filter",
    enum: BookingStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiProperty({
    description: "Start date for slot filtering (YYYY-MM-DD)",
    required: false,
    example: "2024-01-01",
  })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiProperty({
    description: "End date for slot filtering (YYYY-MM-DD)",
    required: false,
    example: "2024-12-31",
  })
  @IsOptional()
  @IsDateString()
  end_date?: string;
}

export class RequestOtpDto {
  @ApiProperty({ description: "WhatsApp number to send OTP to" })
  @IsOptional()
  phone_number: string;

  @ApiProperty({ description: "Email address to send OTP to" })
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiProperty({ description: "Email address to send OTP to" })
  @IsEnum(["whatsapp", "phone", "email"])
  @IsNotEmpty()
  type: string;

  @ApiPropertyOptional({ description: "Student ID" })
  @IsOptional()
  student_id: string;

  @ApiPropertyOptional({ description: "Student Info" })
  @IsOptional()
  student_info: string;
}

export class VerifyOtpDto {
  @ApiProperty({ description: "WhatsApp number to verify" })
  @IsOptional()
  phone_number: string;

  @ApiProperty({ description: "Email address to send OTP to" })
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiProperty({ description: "OTP received on WhatsApp" })
  @IsString()
  @IsNotEmpty()
  otp: string;
}

export class LogDateClickDto {
  @ApiProperty({ example: "2024-08-15" })
  @IsString()
  @IsNotEmpty()
  date: string;
}

export class BookingStatisticsDto {
  @ApiProperty({ description: "Total number of bookings" })
  total_bookings: number;

  @ApiProperty({ description: "Number of completed bookings" })
  completed: number;

  @ApiProperty({ description: "Number of cancelled bookings" })
  cancelled: number;

  @ApiProperty({ description: "Number of expired bookings" })
  expired: number;

  @ApiProperty({ description: "Number of pending bookings" })
  pending: number;

  @ApiProperty({ description: "Peak day with most bookings" })
  peak_day: {
    date: string;
    count: number;
  };

  @ApiProperty({ description: "Total scanned bookings" })
  total_scanned: number;

  constructor(
    total_bookings: number,
    completed: number,
    cancelled: number,
    expired: number,
    pending: number,
    peak_day: { date: string; count: number },
    total_scanned: number
  ) {
    this.total_bookings = total_bookings;
    this.completed = completed;
    this.cancelled = cancelled;
    this.expired = expired;
    this.pending = pending;
    this.peak_day = peak_day;
    this.total_scanned = total_scanned;
  }
}

export class ExcelDownloadQueryDto {
  @ApiProperty({
    description: "Start date for filtering (YYYY-MM-DD)",
    required: false,
    example: "2024-01-01",
  })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiProperty({
    description: "End date for filtering (YYYY-MM-DD)",
    required: false,
    example: "2024-12-31",
  })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiProperty({
    description: "Booking status filter",
    enum: BookingStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiProperty({
    description: "Booking type filter",
    enum: BookingType,
    required: false,
  })
  @IsOptional()
  @IsEnum(BookingType)
  type?: BookingType;

  @ApiProperty({ description: "Student ID filter", required: false })
  @IsOptional()
  @IsString()
  student_id?: string;

  @ApiProperty({ description: "Phone number filter", required: false })
  @IsOptional()
  @IsString()
  phone_number?: string;

  @ApiProperty({ description: "Email filter", required: false })
  @IsOptional()
  @IsEmail()
  email?: string;
}
