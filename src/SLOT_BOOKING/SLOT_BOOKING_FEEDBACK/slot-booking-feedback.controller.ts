import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  Req,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from "@nestjs/swagger";
import { Request } from "express";
import { SlotBookingFeedbackService } from "./slot-booking-feedback.service";
import { CreateSlotBookingFeedbackDto } from "./dto/slot-booking-feedback-create.dto";
import { SlotBookingFeedbackPaginationDto } from "./dto/slot-booking-feedback-pagination.dto";
import { UpdateSlotBookingFeedbackDto } from "./dto/slot-booking-feedback-update.dto";

@ApiTags("Slot Booking Feedback")
@Controller("slot-booking-feedback")
export class SlotBookingFeedbackController {
  constructor(
    private readonly slotBookingFeedbackService: SlotBookingFeedbackService
  ) {}

  @Post()
  @ApiOperation({ summary: "Submit feedback for a slot booking" })
  @ApiResponse({
    status: 201,
    description: "Feedback submitted successfully",
  })
  @ApiResponse({
    status: 400,
    description: "Bad request - Invalid input data",
  })
  @ApiResponse({
    status: 404,
    description: "Slot booking not found",
  })
  @ApiResponse({
    status: 409,
    description: "Feedback already exists for this booking",
  })
  create(
    @Body() createSlotBookingFeedbackDto: CreateSlotBookingFeedbackDto,
    @Req() request: Request
  ) {
    // Extract IP and user agent from request
    const submittedIp = request.ip || request.connection.remoteAddress;
    const userAgent = request.get("user-agent");

    return this.slotBookingFeedbackService.create({
      ...createSlotBookingFeedbackDto,
      submitted_ip: submittedIp,
      user_agent: userAgent,
    });
  }

  @Get()
  @ApiOperation({ summary: "Get all feedback with pagination and filters" })
  @ApiResponse({
    status: 200,
    description: "Feedback retrieved successfully",
  })
  findAll(@Query() paginationDto: SlotBookingFeedbackPaginationDto) {
    return this.slotBookingFeedbackService.findAll(paginationDto);
  }

  @Get("initial-feedback")
  @ApiOperation({ summary: "Get all initial feedback" })
  @ApiResponse({
    status: 200,
    description: "Feedback retrieved successfully",
  })
  findAllInitialFeedback() {
    return this.slotBookingFeedbackService.findAllInitialFeedback();
  }

  @Get("stats")
  @ApiOperation({ summary: "Get feedback statistics and analytics" })
  @ApiResponse({
    status: 200,
    description: "Feedback statistics retrieved successfully",
  })
  getStats() {
    return this.slotBookingFeedbackService.getFeedbackStats();
  }

  @Get("booking/:bookingId")
  @ApiOperation({ summary: "Get feedback by booking ID" })
  @ApiParam({
    name: "bookingId",
    description: "Slot booking ID",
    type: "string",
    format: "uuid",
  })
  @ApiResponse({
    status: 200,
    description: "Feedback retrieved successfully",
  })
  @ApiResponse({
    status: 404,
    description: "Feedback not found for this booking",
  })
  findByBookingId(@Param("bookingId", ParseUUIDPipe) bookingId: string) {
    return this.slotBookingFeedbackService.findByBookingId(bookingId);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get feedback by ID" })
  @ApiParam({
    name: "id",
    description: "Feedback ID",
    type: "string",
    format: "uuid",
  })
  @ApiResponse({
    status: 200,
    description: "Feedback retrieved successfully",
  })
  @ApiResponse({
    status: 404,
    description: "Feedback not found",
  })
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.slotBookingFeedbackService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update feedback" })
  @ApiParam({
    name: "id",
    description: "Feedback ID",
    type: "string",
    format: "uuid",
  })
  @ApiResponse({
    status: 200,
    description: "Feedback updated successfully",
  })
  @ApiResponse({
    status: 404,
    description: "Feedback not found",
  })
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() updateSlotBookingFeedbackDto: UpdateSlotBookingFeedbackDto
  ) {
    return this.slotBookingFeedbackService.update(
      id,
      updateSlotBookingFeedbackDto
    );
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete feedback" })
  @ApiParam({
    name: "id",
    description: "Feedback ID",
    type: "string",
    format: "uuid",
  })
  @ApiResponse({
    status: 200,
    description: "Feedback deleted successfully",
  })
  @ApiResponse({
    status: 404,
    description: "Feedback not found",
  })
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.slotBookingFeedbackService.remove(id);
  }
}
