import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiQuery,
} from "@nestjs/swagger";
import { Response } from "express";
import {
  CreateSlotBookingDto,
  ExcelDownloadQueryDto,
  QuerySlotBookingDto,
  RequestOtpDto,
  UpdateSlotBookingDto,
  VerifyOtpDto,
} from "./dto/slot-booking.dto";
import { SlotBookingService } from "./slot-booking.service";

@ApiTags("Slot Bookings")
@Controller("slot-bookings")
@ApiBearerAuth()
export class SlotBookingController {
  constructor(private readonly slotBookingService: SlotBookingService) {}

  @Post()
  @ApiOperation({ summary: "Create a new slot booking" })
  async create(@Body() createDto: CreateSlotBookingDto) {
    return this.slotBookingService.create(createDto);
  }

  @Get("/stats")
  @ApiOperation({
    summary: "Get comprehensive slot booking and date trend analytics",
  })
  async getAnalytics() {
    return this.slotBookingService.getAnalytics();
  }

  @Get("/weekly-analytics")
  @ApiOperation({
    summary: "Get weekly booking analytics with utilization data",
    description:
      "Retrieves weekly booking analytics including daily utilization percentages, slot details, and booking counts. Supports date range filtering.",
  })
  @ApiQuery({
    name: "startDate",
    required: false,
    description:
      "Start date for analytics (YYYY-MM-DD format). Defaults to current week start.",
    example: "2025-08-17",
  })
  @ApiQuery({
    name: "endDate",
    required: false,
    description:
      "End date for analytics (YYYY-MM-DD format). Defaults to current week end.",
    example: "2025-08-23",
  })
  async getWeeklyBookingAnalytics(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    return this.slotBookingService.getWeeklyBookingAnalytics(
      startDate,
      endDate
    );
  }

  @Post("request-otp")
  @ApiOperation({ summary: "Request OTP for WhatsApp verification" })
  async requestOtp(@Body() requestOtpDto: RequestOtpDto) {
    return this.slotBookingService.generateOtp(requestOtpDto);
  }

  @Post("verify-otp")
  @ApiOperation({ summary: "Verify OTP for WhatsApp number" })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.slotBookingService.verifyOtp(verifyOtpDto);
  }

  @Get()
  @ApiOperation({
    summary: "Get all slot bookings with statistics",
    description:
      "Retrieves slot bookings with pagination and includes booking statistics (total, completed, cancelled, expired, pending counts, peak day, and total scanned). Date filtering is based on slot dates, not booking creation dates.",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QuerySlotBookingDto) {
    return this.slotBookingService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get slot booking by ID" })
  async findOne(@Param("id") id: string) {
    return this.slotBookingService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update slot booking" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateSlotBookingDto
  ) {
    return this.slotBookingService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete slot booking" })
  async remove(@Param("id") id: string) {
    return this.slotBookingService.remove(id);
  }

  @Post("scan-qr")
  async scanQR(
    @Body() body: { bookingId: string; time: string; timezone?: string }
  ) {
    return this.slotBookingService.scanQR(body);
  }

  @Post("log-date-click")
  @ApiOperation({ summary: "Log date click for analytics" })
  async logDateClick(@Body() body: { date: string }, @Req() request: any) {
    return this.slotBookingService.logDateClick(body.date, request);
  }

  @Post("validate-user")
  @ApiOperation({ summary: "Validate user" })
  async validateUser(@Body() createDto: CreateSlotBookingDto) {
    return this.slotBookingService.validateUser(createDto);
  }

  @Get("download/excel")
  @ApiOperation({
    summary: "Download slot bookings as Excel file",
    description:
      "Downloads all slot booking data as an Excel file with optional filtering by date range (based on slot dates), status, and type",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async downloadExcel(
    @Query() query: ExcelDownloadQueryDto,
    @Res() res: Response
  ) {
    return this.slotBookingService.downloadExcel(query, res);
  }

  @Patch("/:id/cancel")
  @ApiOperation({ summary: "Update slot" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "Slot cancelled successfully" })
  @ApiResponse({ status: 404, description: "Slot not found" })
  async cancelAppointment(
    @Param("id") id: string,
    @Body() body: { phone_number: string }
  ) {
    return await this.slotBookingService.cancelAppointment(id, body);
  }

  @Get("/student/:student_id")
  @ApiOperation({ summary: "Get slot booking by student ID" })
  async findByStudentId(@Param("student_id") student_id: string) {
    return this.slotBookingService.findByStudentId(student_id);
  }
}
