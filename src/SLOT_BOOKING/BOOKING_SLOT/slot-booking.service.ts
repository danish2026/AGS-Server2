import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import axios from "axios";
import * as ExcelJS from "exceljs";
import { Response } from "express";
import FormData from "form-data";
import * as jwt from "jsonwebtoken";
import moment from "moment-timezone";
import * as QRCode from "qrcode";
import { Op, col, fn } from "sequelize";
import { EmailService } from "../../EMAIL_SERVICE/email.service";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { StudentDetails } from "../../STUDENT_DETAILS/student_details.entity";
import { DateTrendLog } from "../DATE_TREND_LOG/date_trend_log.entity";
import { Slot } from "../SLOT/slot.entity";
import {
  CreateSlotBookingDto,
  ExcelDownloadQueryDto,
  QuerySlotBookingDto,
  RequestOtpDto,
  UpdateSlotBookingDto,
  VerifyOtpDto,
} from "./dto/slot-booking.dto";
import { slotBookingTemplate } from "./slot-booking-template";
import { BookingStatus, SlotBooking } from "./slot-booking.entity";

@Injectable()
export class SlotBookingService {
  private otpStore: Map<string, { otp: string; expiresAt: Date }> = new Map();
  private readonly otpExpiryMinutes = 5;
  private readonly whatsappServerUrl = process.env.WHATSAPP_SERVER_URL;

  constructor(
    @Inject("SlotBookingRepository")
    private readonly slotBookingRepository: typeof SlotBooking,
    private readonly emailService: EmailService
  ) {}

  async validateUserDto(createDto: CreateSlotBookingDto) {
    try {
      const booking = await this.slotBookingRepository.create(createDto);
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  private async shortenUrl(url: string): Promise<string> {
    try {
      const response = await fetch(
        `https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`
      );
      if (!response.ok) {
        return url;
      }
      const shortUrl = await response.text();
      return shortUrl || url;
    } catch {
      return url;
    }
  }

  async create(createDto: CreateSlotBookingDto) {
    try {
      // Validate slot existence
      const slot = await Slot.findByPk(createDto.slot_id);
      if (!slot) {
        throw new BadRequestException("Invalid slot ID provided");
      }

      // Calculate booked slots
      const bookedSlotsCount = await this.slotBookingRepository.count({
        where: {
          slot_id: createDto.slot_id,
        },
      });

      // Calculate uniform change bookings
      const uniformChangeBookedCount = await this.slotBookingRepository.count({
        where: {
          slot_id: createDto.slot_id,
          type: "change",
        },
      });

      // Check slot availability
      const totalAvailable =
        (slot.total_capacity || 0) + (slot.reschedule_count || 0);
      if (bookedSlotsCount >= totalAvailable) {
        // Format times to 12-hour format
        const startTime12hr = moment(slot.start_time, "HH:mm:ss").format(
          "hh:mm A"
        );
        const endTime12hr = moment(slot.end_time, "HH:mm:ss").format("hh:mm A");
        throw new BadRequestException(
          `No available slots for ${createDto.type || "new"} booking on ${
            slot.date
          } from ${startTime12hr} to ${endTime12hr}`
        );
      }

      // Check uniform change availability
      if (
        createDto.type === "change" &&
        uniformChangeBookedCount >= (slot.allocated_for_change || 0)
      ) {
        throw new BadRequestException(
          "No available slots for uniform change in this time slot"
        );
      }

      // Validate phone number and email formats
      if (
        createDto.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(createDto.email)
      ) {
        throw new BadRequestException(
          `Invalid email format: ${createDto.email}`
        );
      }

      let studentId: string | null = null;
      if (createDto.student_id) {
        // Search for student by Student ID, Mobile, or Email
        const student = await StudentDetails.findOne({
          where: {
            [Op.or]: [
              { student_id: createDto.student_info },
              { father_phone: createDto.student_info },
              { mother_number: createDto.student_info },
              { father_email: createDto.student_info },
              { mother_email: createDto.student_info },
            ],
          },
        });

        if (!student) {
          throw new NotFoundException(
            `No student found with ID, phone, or email: ${createDto.student_info}`
          );
        }
        studentId = student.id;

        // Check for existing booking
        if (createDto.from && createDto.from === "admin") {
          // do nothing
        } else {
          if (createDto.type !== "reschedule") {
            const existingBookingForStudent =
              await this.slotBookingRepository.findOne({
                where: {
                  student_id: studentId,
                  status: {
                    [Op.in]: [BookingStatus.PENDING],
                  },
                },
              });

            if (existingBookingForStudent) {
              throw new BadRequestException(
                `Student with ID ${createDto.student_id} has already booked a slot (Booking ID: ${existingBookingForStudent.id})`
              );
            }
          }
        }
      }

      if (
        (createDto.from && createDto.from === "admin") ||
        createDto.type === "reschedule"
      ) {
        const student = await StudentDetails.findOne({
          where: {
            student_id: createDto.student_id,
          },
        });
        if (!student) {
          throw new NotFoundException(
            `Student with ID ${createDto.student_id} not found`
          );
        }
        studentId = student.id;
        const existingBooking = await this.slotBookingRepository.findAll({
          where: {
            student_id: studentId,
            status: BookingStatus.PENDING,
          },
          attributes: ["id", "status", "slot_id"],
          raw: true,
        });

        const ids = existingBooking.map((booking) => booking.id);

        if (ids?.length > 0) {
          // update the status to expired
          await this.slotBookingRepository.update(
            { status: BookingStatus.CANCELLED },
            { where: { id: { [Op.in]: ids } } }
          );
        }
      }

      // Create the booking
      const booking = await this.slotBookingRepository.create({
        ...createDto,
        student_id: studentId,
        student_info: createDto.student_info,
        is_on_gate_booking: createDto.is_on_gate_booking || false,
      });

      // Generate QR code
      const qrData = `${process.env.WEB_URL}/slot/details/${booking.id}`;
      const qrCode = await QRCode.toDataURL(qrData);

      // Generate JWT token with slot
      const token = jwt.sign(
        {
          bookingId: booking.id,
          studentId: createDto.student_id || null,
          slotId: booking.slot_id,
          phoneNumber: booking.phone_number,
        },
        "SECRET_123#456",
        { expiresIn: "1h" }
      );

      // Prepare WhatsApp and email message
      let caption = `🏫 *AGS*\n\n`;

      let message = "";

      let reschedule_url = `${process.env.WEB_URL}?token=${token}`;
      // ?token=${token}

      let cancel_url = `${process.env.WEB_URL}/home?type=cancel&token=${token}`;
      // /home?type=cancel&token=${token}`;

      let reschedule_tiny_url = await this.shortenUrl(reschedule_url);
      let cancel_tiny_url = await this.shortenUrl(cancel_url);

      // Uniform Measurement Guide URL
      let uniform_guide_url = `${process.env.WEB_URL}/measurement-guide`;
      let uniform_guide_tiny_url = await this.shortenUrl(uniform_guide_url);

      // let message = `✅ Your appointment has been confirmed!\n\n`;

      // let message = "";

      if (createDto.type === "reschedule") {
        message = `✅ Your appointment has been rescheduled and confirmed!\n\n`;
      } else {
        message = `✅ Your appointment has been confirmed!\n\n`;
      }

      caption += message;
      caption += `📋 *Appointment Details:*\n`;
      if (createDto?.student_id) {
        caption += `• Student ID: *${createDto.student_id}*\n`;
      }
      caption += `• Date: *${moment(slot.date, "YYYY-MM-DD").format(
        "DD-MM-YYYY"
      )}*\n`;
      // Format times to 12-hour format
      const startTime12hr = moment(slot.start_time, "HH:mm:ss").format(
        "hh:mm A"
      );
      const endTime12hr = moment(slot.end_time, "HH:mm:ss").format("hh:mm A");
      caption += `• Time Slot: *${startTime12hr} - ${endTime12hr}*\n\n`;

      caption += `📌 *Important Instructions:*\n`;
      caption += `• *Please show this QR code at the security gate for access.*\n\n`;
      caption += `• Please be on time to ensure a smooth experience.\n\n`;
      caption += `• For uniform measurement guide, click here: ${uniform_guide_tiny_url}\n\n`;
      caption += `• If you wish to reschedule your appointment, please visit: ${reschedule_tiny_url}\n\n`;
      caption += `• If you wish to cancel your appointment, please visit: ${cancel_tiny_url}\n\n`;
      caption += `• For any queries or assistance, please contact us at ${
        process.env.CONTACT_NUMBER || "Appointments@ags.edu.sa"
      }.\n\n`;
      caption += `💡 Quick tip: To activate the links above, please reply to this message with the word *AGS*.\n\n`;
      caption += `📌 *_Note: You only need one appointment for all your children._*\n\n`;
      caption += `Thank You\n`;
      caption += `*AGS - Team*`;

      // Send WhatsApp notification (non-critical)
      if (createDto.phone_number) {
        try {
          const qrCodeBuffer = Buffer.from(qrCode.split(",")[1], "base64");
          await this.sendWhatsAppAttach(
            createDto.phone_number,
            qrCodeBuffer,
            caption
          );
        } catch (whatsappError) {
          console.error("Failed to send WhatsApp notification:", whatsappError);
          // Log the error but do not fail the booking creation
        }
      }

      // Send email notification (non-critical)
      if (createDto.email) {
        const qrCodeBuffer = Buffer.from(qrCode.split(",")[1], "base64");
        try {
          const htmlContent = this.generateBookingEmailTemplate(
            booking,
            createDto,
            slot,
            qrCodeBuffer
          );
          await this.emailService.sendEmail({
            to: createDto.email,
            subject: "Slot Booking Confirmation",
            text: caption,
            html: htmlContent,
            attachments: [
              {
                filename: "qrcode.png",
                content: qrCodeBuffer,
                cid: "qrcode",
              },
            ],
          });
        } catch (emailError) {
          console.error("Failed to send email notification:", emailError);
          // Log the error but do not fail the booking creation
        }
      }

      return new DataResponseDto(
        booking,
        true,
        "Slot booking created successfully"
      );
    } catch (error) {
      console.log("Error creating slot booking:", error);
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error; // Propagate client errors as-is
      }
      throw new InternalServerErrorException(
        "Failed to create slot booking due to an unexpected error"
      );
    }
  }

  async findAll(query: QuerySlotBookingDto) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        start_date,
        end_date,
        ...filters
      } = query;
      const where: any = { ...filters };

      // Simple slot date filtering
      let slotDateWhereClause: any = {};
      if (start_date || end_date) {
        const dateCondition = {};
        if (start_date) {
          dateCondition[Op.gte] = start_date;
        }
        if (end_date) {
          dateCondition[Op.lte] = end_date;
        }
        slotDateWhereClause.date = dateCondition;
      }

      // Student search filtering (full_name, father_phone, mother_number, student_id)
      const studentSearchWhereClause: any = {};
      if (search) {
        const likeValue = `%${search}%`;
        studentSearchWhereClause[Op.or] = [
          { full_name: { [Op.iLike]: likeValue } },
          { father_phone: { [Op.iLike]: likeValue } },
          { mother_number: { [Op.iLike]: likeValue } },
          { student_id: { [Op.iLike]: likeValue } },
          { father_email: { [Op.iLike]: likeValue } },
          { mother_email: { [Op.iLike]: likeValue } },
        ];
      }

      const { rows, count } = await this.slotBookingRepository.findAndCountAll({
        where,
        limit: take,
        offset: skip,
        order: [
          ["slot", "date", "DESC"],
          ["createdAt", order || "DESC"],
        ],
        include: [
          {
            model: Slot,
            as: "slot",
            // required: false,
            attributes: ["start_time", "end_time", "date"],
            where: slotDateWhereClause,
          },
          {
            model: StudentDetails,
            as: "student",
            required: !!search, // only require join when searching by student fields
            attributes: [
              "full_name",
              "father_phone",
              "mother_number",
              "student_id",
            ],
            ...(search ? { where: studentSearchWhereClause } : {}),
          },
        ],
      });

      // Calculate simple statistics without complex aggregation
      const allBookingsForStats = (await this.slotBookingRepository.findAll({
        where,
        include: [
          {
            model: Slot,
            // required: false,
            as: "slot",
            attributes: ["date"],
            where: slotDateWhereClause,
          },
          // Apply the same student search filter so statistics match list results
          ...(search
            ? [
                {
                  model: StudentDetails,
                  as: "student",
                  required: true,
                  attributes: ["id"],
                  where: studentSearchWhereClause,
                },
              ]
            : []),
        ],
        raw: true,
      })) as any[];

      // Calculate statistics manually
      const totalBookings = allBookingsForStats.length;
      const completedCount = allBookingsForStats.filter(
        (b) => b.status === BookingStatus.COMPLETED
      ).length;
      const cancelledCount = allBookingsForStats.filter(
        (b) => b.status === BookingStatus.CANCELLED
      ).length;
      const expiredCount = allBookingsForStats.filter(
        (b) => b.status === BookingStatus.EXPIRED
      ).length;
      const pendingCount = allBookingsForStats.filter(
        (b) => b.status === BookingStatus.PENDING
      ).length;
      const totalScanned = allBookingsForStats.filter(
        (b) => b.scanned_at
      ).length;

      // Find peak day
      const dateCounts: { [key: string]: number } = {};
      allBookingsForStats.forEach((booking) => {
        const date = booking["slot.date"];
        if (date) {
          const dateStr = moment(date).format("YYYY-MM-DD");
          dateCounts[dateStr] = (dateCounts[dateStr] || 0) + 1;
        }
      });

      let peakDate = "";
      let peakCount = 0;
      Object.entries(dateCounts).forEach(([date, count]) => {
        if (count > peakCount) {
          peakDate = date;
          peakCount = count;
        }
      });

      const peakDay = peakDate
        ? { date: peakDate, count: peakCount }
        : { date: "", count: 0 };

      // Create statistics object
      const statistics = {
        total_bookings: totalBookings,
        completed: completedCount,
        cancelled: cancelledCount,
        expired: expiredCount,
        pending: pendingCount,
        peak_day: peakDay,
        total_scanned: totalScanned,
      };

      if (!rows.length) {
        return new PaginatedDataResponseDto(
          [],
          true,
          "No slot bookings found for the given criteria",
          count,
          0,
          take,
          page,
          undefined,
          undefined,
          statistics
        );
      }

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Slot bookings retrieved successfully",
        count,
        rows.length,
        take,
        page,
        undefined,
        undefined,
        statistics
      );
    } catch (error) {
      console.error("Error retrieving slot bookings:", error);
      throw new InternalServerErrorException(
        "Failed to retrieve slot bookings due to an unexpected error"
      );
    }
  }

  async findOne(slot_booking_id: string) {
    try {
      const booking = await this.slotBookingRepository.findByPk(
        slot_booking_id,
        {
          include: [
            {
              model: Slot,
              as: "slot",
              attributes: ["start_time", "end_time"],
            },
          ],
        }
      );

      if (!booking) {
        throw new NotFoundException(
          `Slot booking with ID ${slot_booking_id} not found`
        );
      }

      return new DataResponseDto(
        booking,
        true,
        "Slot booking retrieved successfully"
      );
    } catch (error) {
      console.error("Error retrieving slot booking:", error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        "Failed to retrieve slot booking due to an unexpected error"
      );
    }
  }

  async update(slot_booking_id: string, updateDto: UpdateSlotBookingDto) {
    try {
      const booking = await this.slotBookingRepository.findByPk(
        slot_booking_id
      );
      if (!booking) {
        throw new NotFoundException(
          `Slot booking with ID ${slot_booking_id} not found`
        );
      }

      await booking.update(updateDto);
      return new DataResponseDto(
        booking,
        true,
        "Slot booking updated successfully"
      );
    } catch (error) {
      console.error("Error updating slot booking:", error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        "Failed to update slot booking due to an unexpected error"
      );
    }
  }

  async remove(slot_booking_id: string) {
    try {
      const booking = await this.slotBookingRepository.findByPk(
        slot_booking_id
      );
      if (!booking) {
        throw new NotFoundException(
          `Slot booking with ID ${slot_booking_id} not found`
        );
      }

      await booking.destroy();
      return new DataResponseDto(
        null,
        true,
        "Slot booking deleted successfully"
      );
    } catch (error) {
      console.error("Error deleting slot booking:", error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        "Failed to delete slot booking due to an unexpected error"
      );
    }
  }

  async generateOtp(requestOtpDto: RequestOtpDto) {
    try {
      const { phone_number, email, type, student_id } = requestOtpDto;

      // Validate that at least one contact method is provided
      if (!phone_number && !email) {
        throw new BadRequestException(
          "At least one of phone_number or email must be provided"
        );
      }

      // Validate student if provided
      let student;
      if (student_id) {
        student = await StudentDetails.findOne({
          where: {
            [Op.and]: [
              {
                [Op.or]: [
                  { student_id: student_id },
                  { father_phone: student_id },
                  { mother_number: student_id },
                  { father_email: student_id },
                  { mother_email: student_id },
                ],
              },
            ],
          },
        });

        if (!student) {
          // Detect type of input
          let errorMessage = "";
          let errorDescription = "";
          const cleanedStudentId = student_id
            .replace(/\s+/g, "")
            .replace(/^\+/, "");
          if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedStudentId)) {
            // Email format
            errorMessage = "Email Not Found";
            errorDescription =
              "The email you entered is not registered with the school. Use your registered email, mobile number, or Student ID.";
          } else if (/^\d{9,15}$/.test(cleanedStudentId)) {
            // Phone number format (6 to 15 digits)
            errorMessage = "Mobile Number Not Found";
            errorDescription =
              "The mobile number you entered is not registered with the school. Use your registered mobile number, email, or Student ID.";
          } else if (/^[a-zA-Z0-9_-]+$/.test(cleanedStudentId)) {
            // Likely Student ID
            errorMessage = "Student ID Not Found";
            errorDescription =
              "The Student ID you entered is not registered with the school. Use your registered Student ID, mobile number, or email.";
          } else {
            // Completely invalid format
            errorMessage = "Invalid Input";
            errorDescription =
              "The information you entered is not correct. Use your registered Student ID, mobile number, or email.";
          }

          throw new NotFoundException({
            success: false,
            message: errorMessage,
            description: errorDescription,
          });
        }
      }

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + this.otpExpiryMinutes);

      // Store OTP
      const key = phone_number || email;
      this.otpStore.set(key, { otp, expiresAt });

      let responseMessage = "";
      let contactHints = [];

      // Send OTP via Email
      if (type === "email" && email) {
        const subject = "Your OTP for Slot Booking Verification";
        const message = `Your OTP for slot booking verification is: \n\n<b>${otp}</b>\n\n<br>This OTP will expire in ${this.otpExpiryMinutes} minutes.`;
        try {
          this.emailService.sendEmail({
            to: email,
            subject,
            text: message.replace(/<[^>]+>/g, ""),
            html: message,
          });
          contactHints.push(`Email: ${this.maskContactInfo(email)}`);
        } catch (emailError) {
          console.error("Failed to send email OTP:", emailError);
          // Log the error but do not fail OTP generation
        }
      }

      // Send OTP to parent contacts if student exists
      if (student) {
        const subject = "Your OTP for Slot Booking Verification";
        const message = `Your OTP for slot booking verification is: \n\n<b>${otp}</b><br>\n\nThis OTP will expire in ${this.otpExpiryMinutes} minutes.`;

        if (student.father_email) {
          try {
            //await
            this.emailService.sendEmail({
              to: student.father_email,
              subject,
              text: message.replace(/<[^>]+>/g, ""),
              html: message,
            });
            contactHints.push(
              `Email: ${this.maskContactInfo(student.father_email)}`
            );
          } catch (emailError) {
            console.error("Failed to send father email OTP:", emailError);
          }
        }

        if (student.mother_email) {
          try {
            //await
            this.emailService.sendEmail({
              to: student.mother_email,
              subject,
              text: message.replace(/<[^>]+>/g, ""),
              html: message,
            });
            contactHints.push(
              `Email: ${this.maskContactInfo(student.mother_email)}`
            );
          } catch (emailError) {
            console.error("Failed to send mother email OTP:", emailError);
          }
        }
      }

      // Send OTP via WhatsApp
      if (type === "whatsapp" && phone_number) {
        const message = `Your OTP for slot booking verification is: \n\n*${otp}*\n\nThis OTP will expire in ${this.otpExpiryMinutes} minutes.`;
        await this.sendWhatsAppMessage(phone_number, message);
        contactHints.push(`WhatsApp: ${this.maskContactInfo(phone_number)}`);
      }

      responseMessage = `OTP sent to ${contactHints.join(", ")}`;
      return new DataResponseDto(null, true, responseMessage);
    } catch (error) {
      console.error("Error generating OTP:", error);
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        "Failed to generate OTP due to an unexpected error"
      );
    }
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    try {
      const { phone_number, email, otp } = verifyOtpDto;
      const key = phone_number || email;

      if (!key) {
        throw new BadRequestException({
          message: "Missing Contact Information",
          description: "Phone number or email must be provided to verify OTP.",
        });
      }

      const storedOtp = this.otpStore.get(key);
      if (!storedOtp) {
        throw new BadRequestException({
          message: "OTP has expired",
          description:
            "The one-time password you entered is no longer valid. Please request a new one.",
        });
      }

      if (new Date() > storedOtp.expiresAt) {
        this.otpStore.delete(key);
        throw new BadRequestException({
          message: "OTP has expired",
          description:
            "The one-time password you entered is no longer valid. Please request a new one.",
        });
      }

      if (storedOtp.otp !== otp) {
        throw new BadRequestException({
          message: "Invalid OTP",
          description:
            "The one-time password you entered is incorrect. Please try again.",
        });
      }

      // Clear OTP after successful verification
      this.otpStore.delete(key);

      return new DataResponseDto({}, true, "OTP verified successfully");
    } catch (error) {
      console.error("Error verifying OTP:", error);
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        "Failed to verify OTP due to an unexpected error"
      );
    }
  }

  private async sendWhatsAppMessage(
    phoneNumber: string,
    message: string
  ): Promise<void> {
    try {
      const response = await fetch(`${this.whatsappServerUrl}/whatsapp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Add authentication headers if required by the API
          // "Authorization": "Bearer YOUR_API_TOKEN",
        },
        body: JSON.stringify({
          number: phoneNumber,
          message: message,
        }),
      });

      const contentType = response.headers.get("content-type");
      let responseBody;

      if (contentType && contentType.includes("application/json")) {
        responseBody = await response.json();
      } else {
        responseBody = await response.text();
      }

      if (!response.ok) {
        console.error("WhatsApp API error:", {
          status: response.status,
          statusText: response.statusText,
          body: responseBody,
        });
        throw new Error(
          `WhatsApp API responded with status ${response.status}: ${responseBody}`
        );
      }
    } catch (error) {
      console.error("Error sending WhatsApp message:", error);
      throw new Error(`Failed to send WhatsApp message: ${error.message}`);
    }
  }

  private async checkSlotAvailability(slot_id: string) {
    try {
      // Validate slot existence
      const slot = await Slot.findByPk(slot_id);
      if (!slot) {
        throw new BadRequestException("Invalid slot ID provided");
      }

      // Calculate booked slots
      const bookedSlotsCount = await this.slotBookingRepository.count({
        where: {
          slot_id,
          status: {
            [Op.notIn]: [BookingStatus.CANCELLED, BookingStatus.EXPIRED],
          },
        },
      });

      // ongate booking
      const ongateBookedSlotsCount = await this.slotBookingRepository.count({
        where: {
          slot_id,
          is_on_gate_booking: true,
          status: {
            [Op.notIn]: [BookingStatus.CANCELLED, BookingStatus.EXPIRED],
          },
        },
      });

      const onGateAvailableSlots =
        (slot.on_gate_count || 0) - ongateBookedSlotsCount;

      // Calculate total available slots
      const totalAvailable =
        (slot.total_capacity || 0) + (slot.reschedule_count || 0);

      const availableSlots = totalAvailable - bookedSlotsCount;

      const isSlotAvailable = onGateAvailableSlots > 0 || availableSlots > 0;

      return {
        isSlotAvailable,
        totalCapacity: slot.total_capacity,
        rescheduleCount: slot.reschedule_count,
        bookedSlots: bookedSlotsCount,
        onGateAvailableSlots,
        availableSlots: totalAvailable - bookedSlotsCount,
      };
    } catch (error) {
      console.error("Error checking slot availability:", error);
      return {
        isSlotAvailable: false,
        totalCapacity: 0,
        rescheduleCount: 0,
        bookedSlots: 0,
        availableSlots: 0,
      };
    }
  }

  async scanQR(dto: { bookingId: string; time: string }) {
    try {
      const booking = await this.slotBookingRepository.findByPk(dto.bookingId, {
        include: [{ model: Slot }, { model: StudentDetails, as: "student" }],
      });

      if (!booking) {
        return {
          status: "invalid",
          message: "Invalid QR code",
          isSlotAvailable: false,
          tokenUrl: null,
          totalCapacity: 0,
          rescheduleCount: 0,
          bookedSlots: 0,
          availableSlots: 0,
        };
      }

      // Check if QR code has already been scanned successfully
      if (booking?.status === BookingStatus.COMPLETED && booking.scanned_at) {
        const scannedTime = moment(booking.scanned_at).format(
          "DD-MM-YYYY hh:mm A"
        );
        return {
          status: "already_scanned",
          message: `Scanned Successfully On ${scannedTime}`,
          booking: booking,
          isSlotAvailable: false,
          tokenUrl: null,
          totalCapacity: 0,
          rescheduleCount: 0,
          bookedSlots: 0,
          availableSlots: 0,
          scannedAt: booking.scanned_at,
        };
      }

      if (booking?.status === BookingStatus.CANCELLED) {
        let hasPendingBooking = false;
        if (booking.student_id) {
          const pendingBooking = await this.slotBookingRepository.findOne({
            where: {
              student_id: booking.student_id,
              status: BookingStatus.PENDING,
            },
          });
          hasPendingBooking = !!pendingBooking;
        }

        // Only send new appointment link if no pending booking exists
        if (!hasPendingBooking) {
          const newAppointmentUrl = `${process.env.WEB_URL}`;
          let shortUrl = await this.shortenUrl(newAppointmentUrl);

          // Format the cancelled booking details
          const formattedDate = new Date(booking.slot.date).toLocaleDateString(
            "en-US",
            {
              year: "numeric",
              month: "long",
              day: "numeric",
            }
          );

          const startTime12hr = moment(
            booking.slot.start_time,
            "HH:mm:ss"
          ).format("hh:mm A");
          const endTime12hr = moment(booking.slot.end_time, "HH:mm:ss").format(
            "hh:mm A"
          );

          const message = `🏫 *AGS*\n\n⚠️ Your appointment on ${formattedDate} from ${startTime12hr} to ${endTime12hr} has been cancelled.\n\n📅 *Book a New Appointment*\nYou can easily schedule a new appointment by clicking the link below:\n\n${shortUrl}\n\n📞 For any assistance, please contact us at ${
            process.env.CONTACT_NUMBER || "Appointments@ags.edu.sa"
          }.\n\n💡 Quick tip: To activate the links above, please reply to this message with the word AGS.\n\nThank You\n*AGS - Team*`;

          // Send WhatsApp notification for new appointment booking
          if (booking.phone_number) {
            try {
              await this.sendWhatsAppMessage(booking.phone_number, message);
              console.log(
                `New appointment WhatsApp sent to: ${booking.phone_number}`
              );
            } catch (whatsappError) {
              console.error(
                "Failed to send new appointment WhatsApp:",
                whatsappError
              );
            }
          }

          // Send email notification for new appointment booking
          if (booking.email) {
            try {
              const htmlContent = this.generateNewAppointmentEmailTemplate(
                booking,
                booking.slot,
                newAppointmentUrl
              );
              await this.emailService.sendEmail({
                to: booking.email,
                subject: "Book Your New Appointment - AGS",
                text: message,
                html: htmlContent,
              });
              console.log(`New appointment email sent to: ${booking.email}`);
            } catch (emailError) {
              console.error(
                "Failed to send new appointment email:",
                emailError
              );
            }
          }
        }
        return {
          status: "cancelled",
          message: "Time slot has been cancelled.",
          booking: booking,
          isSlotAvailable: 0,
          tokenUrl: 0,
          totalCapacity: 0,
          rescheduleCount: 0,
          bookedSlots: 0,
          availableSlots: 0,
        };
      }

      const slotStartTime = moment.tz(
        `${booking?.slot?.date} ${booking?.slot?.start_time}`,
        "YYYY-MM-DD HH:mm:ss",
        "Asia/Riyadh"
      );

      const slotEndTime = moment.tz(
        `${booking.slot.date} ${booking?.slot?.end_time}`,
        "YYYY-MM-DD HH:mm:ss",
        "Asia/Riyadh"
      );

      // const now = moment(new Date(dto.time));
      const now = moment.tz(
        `${moment().tz("Asia/Riyadh").format("YYYY-MM-DD")} ${dto.time}`,
        "YYYY-MM-DD HH:mm:ss",
        "Asia/Riyadh"
      );

      if (!slotStartTime.isValid() || !slotEndTime?.isValid()) {
        console.log("Invalid slot datetime format");
        return {
          status: "invalid",
          message: "Invalid slot datetime format",
          isSlotAvailable: false,
          tokenUrl: null,
          totalCapacity: 0,
          rescheduleCount: 0,
          bookedSlots: 0,
          availableSlots: 0,
        };
      }

      // Check slot availability
      const availability = await this.checkSlotAvailability(booking?.slot_id);

      // Generate JWT token with slot and availability details
      const token = jwt.sign(
        {
          bookingId: booking.id,
          studentId: booking.student?.student_id || null,
          slotId: booking.slot_id,
          phoneNumber: booking.phone_number,
          date: booking.slot.date,
          startTime: booking.slot.start_time,
          endTime: booking.slot.end_time,
          isSlotAvailable: availability.isSlotAvailable,
          totalCapacity: availability.totalCapacity,
          rescheduleCount: availability.rescheduleCount,
          bookedSlots: availability.bookedSlots,
          availableSlots: availability.availableSlots,
        },
        "SECRET", // Replace with your actual JWT secret
        { expiresIn: "1h" }
      );

      // Construct token URL based on isSlotAvailable
      let tokenUrl = availability.isSlotAvailable
        ? `${process.env.WEB_URL}/reschedule?token=${token}`
        : `${process.env.WEB_URL}?token=${token}`;

      // 30 minutes buffer for check-in window
      const checkInStartTime = slotStartTime.clone().subtract(30, "minutes");
      const checkInEndTime = slotEndTime.clone().add(30, "minutes");

      if (now.isAfter(checkInEndTime)) {
        // After the allowed buffer window (expired)
        console.log("Status: EXPIRED - After slot end time + 30min buffer");

        // Prepare notification message with tokenUrl on a separate line
        const formattedDate = new Date(booking.slot.date).toLocaleDateString(
          "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
          }
        );
        // Format times to 12-hour format
        const startTime12hr = moment(
          booking.slot.start_time,
          "HH:mm:ss"
        ).format("hh:mm A");
        const endTime12hr = moment(booking.slot.end_time, "HH:mm:ss").format(
          "hh:mm A"
        );
        const slotTime = `${startTime12hr} - ${endTime12hr}`;
        let _url = `${tokenUrl}&bookingType=ongate`;

        let tiny_url = await this.shortenUrl(_url);
        let message = "";
        if (!booking.scanned_at) {
          if (availability.isSlotAvailable) {
            message = `🏫 *AGS*\n\nYour slot on ${formattedDate} from ${slotTime} has expired.\n\nWe have found a token for you in the current slot. Kindly book your token by clicking the following link:\n\n${tiny_url}\n\n💡 Quick tip: To activate the links above, please reply to this message with the word AGS.\n\nThank You\n*AGS - Team*`;
          } else {
            message = `🏫 *AGS*\n\nYour slot on ${formattedDate} from ${slotTime} has expired.\n\nPlease reschedule your slot using the following link:\n\n${tiny_url}\n\n💡 Quick tip: To activate the links above, please reply to this message with the word AGS.\n\nThank you!`;
          }
        }

        // Send WhatsApp notification
        if (booking.phone_number && availability.isSlotAvailable) {
          await this.sendWhatsAppMessage(booking.phone_number, message);
        }

        // Update booking status to EXPIRED
        await booking.update({
          status: BookingStatus.EXPIRED,
          scanned_at: now.toDate(),
        });

        // Send email notification
        if (booking.email) {
          try {
            const htmlContent = this.generateRescheduleEmailTemplate(
              booking,
              booking.slot,
              tokenUrl
            );
            await this.emailService.sendEmail({
              to: booking.email,
              subject: "Your Slot Has Expired - Reschedule Now",
              text: message,
              html: htmlContent,
            });
            console.log(
              `Email reschedule notification sent to: ${booking.email}`
            );
          } catch (emailError) {
            console.error(
              "Failed to send email reschedule notification:",
              emailError
            );
          }
        }

        return {
          status: "expired",
          message: "Time slot has expired. Reschedule notifications sent.",
          booking: booking,
          isSlotAvailable: availability.isSlotAvailable,
          tokenUrl: tokenUrl,
          totalCapacity: availability.totalCapacity,
          rescheduleCount: availability.rescheduleCount,
          bookedSlots: availability.bookedSlots,
          availableSlots: availability.availableSlots,
        };
      } else if (now.isBefore(checkInStartTime)) {
        // Before the allowed buffer window (future)
        console.log("Status: FUTURE - Before slot start time - 30min buffer");

        // Find today's first available slot (current or upcoming)
        const todayDate = moment().tz("Asia/Riyadh").format("YYYY-MM-DD");
        const nowLocal = moment().tz("Asia/Riyadh");
        let targetSlot: Slot | null = null;
        let targetAvailability: {
          isSlotAvailable: boolean;
          totalCapacity: number;
          rescheduleCount: number;
          bookedSlots: number;
          availableSlots: number;
        } | null = null;

        const todaySlots = await Slot.findAll({
          where: { date: todayDate },
          order: [["start_time", "ASC"]],
        });

        for (const s of todaySlots) {
          const sStart = moment.tz(
            `${s.date} ${s.start_time}`,
            "YYYY-MM-DD HH:mm:ss",
            "Asia/Riyadh"
          );
          const sEnd = moment.tz(
            `${s.date} ${s.end_time}`,
            "YYYY-MM-DD HH:mm:ss",
            "Asia/Riyadh"
          );
          const sCheckInStart = sStart.clone().subtract(30, "minutes");

          // Consider slots that are in check-in window or upcoming today (not past)
          const isNotPast = nowLocal.isBefore(sEnd.clone().add(30, "minutes"));
          const isCurrentOrUpcoming =
            nowLocal.isSameOrAfter(sCheckInStart) ||
            nowLocal.isBefore(sCheckInStart);
          const withinOrUpcoming = isNotPast && isCurrentOrUpcoming;
          if (!withinOrUpcoming) continue;

          const sAvailability = await this.checkSlotAvailability(s.slot_id);
          if (sAvailability.isSlotAvailable) {
            targetSlot = s;
            targetAvailability = sAvailability;
            break;
          }
        }

        // Build token for rescheduling; prefer today's available slot if found
        let rescheduleToken = token; // fallback to previously built token
        let targetParams = "";
        if (targetSlot && targetAvailability) {
          rescheduleToken = jwt.sign(
            {
              bookingId: booking.id,
              studentId: booking.student?.student_id || null,
              slotId: targetSlot.slot_id,
              phoneNumber: booking.phone_number,
              date: targetSlot.date,
              startTime: targetSlot.start_time,
              endTime: targetSlot.end_time,
              isSlotAvailable: targetAvailability.isSlotAvailable,
              totalCapacity: targetAvailability.totalCapacity,
              rescheduleCount: targetAvailability.rescheduleCount,
              bookedSlots: targetAvailability.bookedSlots,
              availableSlots: targetAvailability.availableSlots,
            },
            "SECRET",
            { expiresIn: "1h" }
          );

          targetParams =
            `&targetDate=${encodeURIComponent(targetSlot.date)}` +
            `&targetStartTime=${encodeURIComponent(targetSlot.start_time)}` +
            `&targetEndTime=${encodeURIComponent(targetSlot.end_time)}` +
            `&targetSlotId=${encodeURIComponent(targetSlot.slot_id)}`;
        }

        tokenUrl = `${process.env.WEB_URL}/reschedule?token=${rescheduleToken}&bookingType=ongate&type=reschedule${targetParams}`;
        let tiny_url = await this.shortenUrl(tokenUrl);

        // Build human-friendly times for the message
        const targetStartForMsg = targetSlot
          ? moment(targetSlot.start_time, "HH:mm:ss").format("hh:mm A")
          : moment(booking.slot?.start_time, "HH:mm:ss").format("hh:mm A");
        const targetEndForMsg = targetSlot
          ? moment(targetSlot.end_time, "HH:mm:ss").format("hh:mm A")
          : moment(booking.slot?.end_time, "HH:mm:ss").format("hh:mm A");
        const targetDateForMsg = targetSlot
          ? targetSlot.date
          : booking?.slot?.date;

        const message = `🏫 *AGS*\n\nYour slot on ${
          booking?.slot?.date
        } from ${moment(booking.slot?.start_time, "HH:mm:ss").format(
          "hh:mm A"
        )} to ${moment(booking.slot?.end_time, "HH:mm:ss").format(
          "hh:mm A"
        )} is scheduled for a future time.\nIf you'd like to attend earlier, you can reschedule to today's available slot (${targetDateForMsg} ${targetStartForMsg} - ${targetEndForMsg}) using the link below:\n\n${tiny_url}\n\n💡 Quick tip: To activate the links above, please reply to this message with the word AGS.\n\nThank you!`;
        // Send WhatsApp notification when we have availability
        if (
          booking.phone_number &&
          (targetSlot ? true : availability.isSlotAvailable)
        ) {
          await this.sendWhatsAppMessage(booking.phone_number, message);
        }

        return {
          status: "future",
          message: "Time slot is in the future",
          booking: booking,
          isSlotAvailable: targetAvailability
            ? targetAvailability.isSlotAvailable
            : availability.isSlotAvailable,
          tokenUrl: tokenUrl,
          totalCapacity: targetAvailability
            ? targetAvailability.totalCapacity
            : availability.totalCapacity,
          rescheduleCount: targetAvailability
            ? targetAvailability.rescheduleCount
            : availability.rescheduleCount,
          bookedSlots: targetAvailability
            ? targetAvailability.bookedSlots
            : availability.bookedSlots,
          availableSlots: targetAvailability
            ? targetAvailability.availableSlots
            : availability.availableSlots,
        };
      } else {
        // Within the allowed buffer window (valid)
        console.log("Status: VALID - Within slot duration + 30min buffer");
        await booking.update({
          status: BookingStatus.COMPLETED,
          scanned_at: now.toDate(),
        });
        return {
          status: "valid",
          message: "Successfully checked in",
          booking: booking,
          isSlotAvailable: availability.isSlotAvailable,
          tokenUrl: tokenUrl,
          totalCapacity: availability.totalCapacity,
          rescheduleCount: availability.rescheduleCount,
          bookedSlots: availability.bookedSlots,
          availableSlots: availability.availableSlots,
        };
      }
    } catch (error) {
      console.log("QR Scan Error:", error);
      return {
        status: "invalid",
        message: "Invalid QR code format",
        isSlotAvailable: false,
        tokenUrl: null,
        totalCapacity: 0,
        rescheduleCount: 0,
        bookedSlots: 0,
        availableSlots: 0,
      };
    }
  }

  private generateRescheduleEmailTemplate(
    booking: SlotBooking,
    slot: Slot,
    rescheduleUrl: string
  ): string {
    const formattedDate = new Date(slot.date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    // Format times to 12-hour format
    const startTime12hr = moment(slot.start_time, "HH:mm:ss").format("hh:mm A");
    const endTime12hr = moment(slot.end_time, "HH:mm:ss").format("hh:mm A");
    const slotTime = `${startTime12hr} - ${endTime12hr}`;

    return `
      <html>
        <body>
          <h2>Your Slot Has Expired</h2>
          <p>Dear ${booking.email || "Customer"},</p>
          <p>Your slot on ${formattedDate} from ${slotTime} has expired.</p>
          <p>Please reschedule your slot at your earliest convenience:</p>
          <p><a href="${rescheduleUrl}" style="background-color: #ff4d4f; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reschedule Slot</a></p>
          <p>Booking ID: ${booking.id}</p>
          <p>Thank you for choosing AGS!</p>
        </body>
      </html>
    `;
  }

  private generateFeedbackEmailTemplate(
    booking: SlotBooking,
    slot: Slot
  ): string {
    const formattedDate = new Date(slot.date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    // Format times to 12-hour format
    const startTime12hr = moment(slot.start_time, "HH:mm:ss").format("hh:mm A");
    const endTime12hr = moment(slot.end_time, "HH:mm:ss").format("hh:mm A");
    const slotTime = `${startTime12hr} - ${endTime12hr}`;
    const feedbackUrl = `${process.env.WEB_URL}/feedback/${booking.id}`;

    return `
      <html>
        <body>
          <h2>Thank You for Your Visit!</h2>
          <p>Dear ${booking.email || "Customer"},</p>
          <p>We hope your slot on ${formattedDate} from ${slotTime} was successful.</p>
          <p>We value your feedback to help us improve our services. Please take a moment to share your experience:</p>
          <p><a href="${feedbackUrl}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Submit Feedback</a></p>
          <p>Booking ID: ${booking.id}</p>
          <p>Thank you for choosing AGS!</p>
        </body>
      </html>
    `;
  }

  private async sendWhatsAppAttach(
    phoneNumber: string,
    fileBuffer: Buffer,
    caption: string
  ) {
    try {
      const formData = new FormData();
      // Use phone number with country code; adjust based on API requirements
      const formattedPhoneNumber = `${phoneNumber}`;
      formData.append("number", formattedPhoneNumber);
      formData.append("file", fileBuffer, {
        filename: "qrcode.png",
        contentType: "image/png",
      });
      formData.append("caption", caption);

      console.log("Sending WhatsApp image to:", formattedPhoneNumber);
      console.log("Caption:", caption);
      console.log("File Buffer Size:", fileBuffer.length, "bytes");

      const response = await axios.post(
        `${this.whatsappServerUrl}/sendImage`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            // Add authentication headers if required by the API
            // "Authorization": "Bearer YOUR_API_TOKEN",
          },
          timeout: 30000,
        }
      );

      console.log("WhatsApp image sent successfully:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error sending WhatsApp image:", {
        message: error.message,
        response: error.response
          ? {
              status: error.response.status,
              data: error.response.data,
              headers: error.response.headers,
            }
          : null,
      });
      throw new Error(`Failed to send WhatsApp image: ${error.message}`);
    }
  }

  private maskContactInfo(contact: string): string {
    if (!contact) return "";

    if (contact.includes("@")) {
      // Email masking: show first 3 characters and domain
      const [localPart, domain] = contact.split("@");
      const maskedLocal =
        localPart.substring(0, 3) +
        "*".repeat(Math.max(0, localPart.length - 3));
      return `${maskedLocal}@${domain}`;
    } else {
      // Phone number masking: show first 3 and last 2 digits
      if (contact.length <= 5) return contact;
      const firstThree = contact.substring(0, 3);
      const lastTwo = contact.substring(contact.length - 2);
      const middleStars = "*".repeat(contact.length - 5);
      return `${firstThree}${middleStars}${lastTwo}`;
    }
  }

  private generateBookingEmailTemplate(
    booking: SlotBooking,
    createDto: CreateSlotBookingDto,
    slot: Slot,
    qrCodeBuffer: Buffer
  ): string {
    // Use slot date instead of current date
    const formattedDate = new Date(slot.date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Format times to 12-hour format
    const startTime12hr = moment(slot.start_time, "HH:mm:ss").format("hh:mm A");
    const endTime12hr = moment(slot.end_time, "HH:mm:ss").format("hh:mm A");
    const slotTime = `${startTime12hr} - ${endTime12hr}`;

    // QR Code URL
    const qrCodeUrl = `${process.env.WEB_URL}/slot/details/${booking.id}`;

    // Uniform Measurement Guide URL
    const uniformGuideUrl = `${process.env.WEB_URL}/measurement-guide`;

    // Replace placeholders with actual booking data
    return slotBookingTemplate
      .replace(/{{BOOKING_ID}}/g, booking.id)
      .replace(/{{STUDENT_ID}}/g, createDto.student_id || "N/A")
      .replace(/{{EMAIL}}/g, createDto.email || "N/A")
      .replace(/{{DATE}}/g, formattedDate)
      .replace(/{{SLOT_TIME}}/g, slotTime)
      .replace(/{{QR_CODE_URL}}/g, qrCodeUrl)
      .replace(/{{UNIFORM_GUIDE_URL}}/g, uniformGuideUrl);
  }

  async logDateClick(date: string, request?: any) {
    try {
      const ipAddress = this.extractIpAddress(request);

      await DateTrendLog.create({
        date,
        ip_address: ipAddress || null,
      });

      console.log(`Date click logged for: ${date}`);
      return new DataResponseDto(null, true, "Date click logged successfully");
    } catch (error) {
      console.error("Failed to log date click:", error);
      // Don't throw error - just log it silently
      return new DataResponseDto(null, false, "Failed to log date click");
    }
  }

  /**
   * Extract IP address from request headers
   */
  private extractIpAddress(request: any): string | undefined {
    return (
      request?.ip ||
      request?.headers?.["x-forwarded-for"]?.split(",")[0] ||
      request?.headers?.["x-real-ip"] ||
      request?.connection?.remoteAddress ||
      request?.socket?.remoteAddress ||
      undefined
    );
  }

  async getAnalytics() {
    try {
      // Simple analytics without complex aggregation
      const totalBookings = await this.slotBookingRepository.count();

      // Get all bookings and process them manually
      const allBookings = (await this.slotBookingRepository.findAll({
        include: [
          {
            model: Slot,
            as: "slot",
            attributes: ["start_time", "end_time", "date"],
          },
        ],
        raw: true,
      })) as any[];

      // Process bookings by type
      const bookingsByType: { [key: string]: number } = {};
      allBookings.forEach((booking) => {
        const type = booking.type || "unknown";
        bookingsByType[type] = (bookingsByType[type] || 0) + 1;
      });

      // Process bookings by status
      const bookingsByStatus: { [key: string]: number } = {};
      allBookings.forEach((booking) => {
        const status = booking.status || "unknown";
        bookingsByStatus[status] = (bookingsByStatus[status] || 0) + 1;
      });

      // Process bookings per slot
      const slotBookings: { [key: string]: number } = {};
      const slotDetails: { [key: string]: any } = {};
      allBookings.forEach((booking) => {
        const slotId = booking.slot_id;
        if (slotId) {
          slotBookings[slotId] = (slotBookings[slotId] || 0) + 1;
          slotDetails[slotId] = {
            date: booking["slot.date"],
            start_time: booking["slot.start_time"],
            end_time: booking["slot.end_time"],
          };
        }
      });

      // Get top slots
      const topSlots = Object.entries(slotBookings)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([slotId, count]) => {
          // Format times to 12-hour format
          const startTime12hr = moment(
            slotDetails[slotId]?.start_time,
            "HH:mm:ss"
          ).format("hh:mm A");
          const endTime12hr = moment(
            slotDetails[slotId]?.end_time,
            "HH:mm:ss"
          ).format("hh:mm A");
          return {
            slotId,
            date: slotDetails[slotId]?.date,
            time: `${startTime12hr} - ${endTime12hr}`,
            bookingCount: count,
          };
        });

      // Process booking trends by date
      const dateBookings: { [key: string]: number } = {};
      allBookings.forEach((booking) => {
        const date = booking.createdAt;
        if (date) {
          const dateStr = moment(date).format("YYYY-MM-DD");
          dateBookings[dateStr] = (dateBookings[dateStr] || 0) + 1;
        }
      });

      const trends = Object.entries(dateBookings)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, count]) => ({
          date,
          bookingCount: count,
        }));

      // Get DateTrendLog data for click trends (counting total clicks, not unique IPs)
      // Get click distribution for all time (all dates ordered ASC)
      const clickDistribution = await DateTrendLog.findAll({
        attributes: ["date", [fn("COUNT", col("id")), "clickCount"]],
        group: ["date"],
        order: [["date", "ASC"]],
        raw: true,
      });

      // Get most clicked dates (top 10 dates with highest click counts) - all time
      const mostClickedDates = await DateTrendLog.findAll({
        attributes: ["date", [fn("COUNT", col("id")), "clickCount"]],
        group: ["date"],
        order: [[fn("COUNT", col("id")), "DESC"]],
        limit: 10,
        raw: true,
      });

      // Get total clicks for all time
      const totalClicksResult = await DateTrendLog.count();

      const analyticsData = {
        dateTrends: {
          mostClickedDates: (clickDistribution as any[]).map((item) => ({
            date: item.date,
            clickCount: parseInt(item.clickCount),
          })),
          distribution: (mostClickedDates as any[]).map((item) => ({
            date: item.date,
            clickCount: parseInt(item.clickCount),
          })),
          totalClicks: totalClicksResult,
        },
        bookingAnalytics: {
          totalBookings,
          byType: bookingsByType,
          byStatus: bookingsByStatus,
          topSlots,
          trends,
        },
      };

      return new DataResponseDto(
        analyticsData,
        true,
        "Analytics data retrieved successfully"
      );
    } catch (error) {
      console.error("Error retrieving analytics:", error);
      throw new InternalServerErrorException(
        "Failed to retrieve analytics due to an unexpected error"
      );
    }
  }

  async getWeeklyBookingAnalytics(startDate?: string, endDate?: string) {
    try {
      // Default to current week if no dates provided
      let start: moment.Moment;
      let end: moment.Moment;

      if (startDate && endDate) {
        start = moment(startDate).startOf("week");
        end = moment(endDate).endOf("week");
      } else {
        // Default to current week
        start = moment().startOf("week");
        end = moment().endOf("week");
      }

      // Get all slots within the date range
      const slots = await Slot.findAll({
        where: {
          date: {
            [Op.between]: [
              start.format("YYYY-MM-DD"),
              end.format("YYYY-MM-DD"),
            ],
          },
        },
        order: [
          ["date", "ASC"],
          ["start_time", "ASC"],
        ],
        raw: true,
      });

      // Get all bookings for these slots
      const slotIds = slots.map((slot) => slot.slot_id);
      const bookings = await this.slotBookingRepository.findAll({
        where: {
          slot_id: { [Op.in]: slotIds },
          status: {
            [Op.notIn]: [BookingStatus.CANCELLED, BookingStatus.EXPIRED],
          },
        },
        raw: true,
      });

      // Group bookings by slot
      const bookingsBySlot: { [key: string]: any[] } = {};
      bookings.forEach((booking) => {
        if (!bookingsBySlot[booking.slot_id]) {
          bookingsBySlot[booking.slot_id] = [];
        }
        bookingsBySlot[booking.slot_id].push(booking);
      });

      // Calculate daily utilization
      const dailyUtilization: { [key: string]: number } = {};
      const dailySlots: { [key: string]: any[] } = {};
      const dailyTotalCapacity: { [key: string]: number } = {};
      const dailyTotalBooked: { [key: string]: number } = {};

      slots.forEach((slot) => {
        const dateStr = slot.date;
        const slotBookings = bookingsBySlot[slot.slot_id] || [];
        const totalCapacity = slot.total_capacity || 0;
        const rescheduleCount = slot.reschedule_count || 0;
        // const totalAvailable = totalCapacity + rescheduleCount;

        const utilizationPercentage =
          totalCapacity > 0
            ? Math.round((slotBookings.length / totalCapacity) * 100)
            : 0;

        // Aggregate daily utilization and totals
        if (!dailyUtilization[dateStr]) {
          dailyUtilization[dateStr] = 0;
          dailySlots[dateStr] = [];
          dailyTotalCapacity[dateStr] = 0;
          dailyTotalBooked[dateStr] = 0;
        }

        dailyUtilization[dateStr] += utilizationPercentage;
        dailyTotalCapacity[dateStr] += totalCapacity;
        dailyTotalBooked[dateStr] += slotBookings.length;

        dailySlots[dateStr].push({
          slot_id: slot.slot_id,
          start_time: slot.start_time,
          end_time: slot.end_time,
          total_capacity: totalCapacity,
          reschedule_count: rescheduleCount,
          total_available: totalCapacity,
          booked_count: slotBookings.length,
          utilization_percentage: utilizationPercentage,
        });
      });

      // Calculate average daily utilization
      Object.keys(dailyUtilization).forEach((date) => {
        const slotCount = dailySlots[date].length;
        dailyUtilization[date] =
          slotCount > 0 ? Math.round(dailyUtilization[date] / slotCount) : 0;
      });

      // Generate weekly timeline data
      const weeklyTimeline = [];
      const current = start.clone();

      while (current.isSameOrBefore(end)) {
        const dateStr = current.format("YYYY-MM-DD");
        const dayName = current.format("ddd").toUpperCase();
        const dayNumber = current.format("DD");

        weeklyTimeline.push({
          date: dateStr,
          day_name: dayName,
          day_number: dayNumber,
          total_capacity: dailyTotalCapacity[dateStr] || 0,
          total_booked: dailyTotalBooked[dateStr] || 0,
          slots: dailySlots[dateStr] || [],
        });

        current.add(1, "day");
      }

      // Calculate summary statistics
      const totalSlots = slots.length;
      const totalBookings = bookings.length;
      const averageUtilization =
        Object.values(dailyUtilization).length > 0
          ? Math.round(
              Object.values(dailyUtilization).reduce((a, b) => a + b, 0) /
                Object.values(dailyUtilization).length
            )
          : 0;

      // Calculate booking counts by status (all bookings, not just date range)
      const allBookings = await this.slotBookingRepository.findAll({
        raw: true,
      });

      const completedBookings = allBookings.filter(
        (booking) => booking.status === BookingStatus.COMPLETED
      ).length;
      const pendingBookings = allBookings.filter(
        (booking) => booking.status === BookingStatus.PENDING
      ).length;
      const scannedBookings = allBookings.filter(
        (booking) => booking.scanned_at
      ).length;
      const totalAllBookings = allBookings.length;

      const analyticsData = {
        date_range: {
          start_date: start.format("YYYY-MM-DD"),
          end_date: end.format("YYYY-MM-DD"),
          display_text: `${start.format("MMMM YYYY")} - Week of ${start.format(
            "MMM DD"
          )}`,
        },
        booking_counts: {
          total_bookings: totalAllBookings,
          completed_bookings: completedBookings,
          pending_bookings: pendingBookings,
          scanned_bookings: scannedBookings,
        },
        weekly_timeline: weeklyTimeline,
        summary: {
          total_slots: totalSlots,
          total_bookings: totalBookings,
          average_utilization: averageUtilization,
          date_range_days: weeklyTimeline.length,
        },
      };

      return new DataResponseDto(
        analyticsData,
        true,
        "Weekly booking analytics retrieved successfully"
      );
    } catch (error) {
      console.error("Error retrieving weekly booking analytics:", error);
      throw new InternalServerErrorException(
        "Failed to retrieve weekly booking analytics due to an unexpected error"
      );
    }
  }

  async validateUser(createDto: CreateSlotBookingDto) {
    try {
      let message = "";
      let status: "success" | "error" = "error";
      let data: any = [];
      let _student = null;

      // Find student by student_id, email, or phone_number
      if (createDto.student_id) {
        _student = await StudentDetails.findOne({
          where: {
            [Op.or]: [
              { student_id: createDto.student_id },
              { father_phone: createDto.student_id },
              { mother_number: createDto.student_id },
              { father_email: createDto.student_id },
              { mother_email: createDto.student_id },
            ],
          },
        });
      }

      let booking: any = [];
      if (_student) {
        booking = await this.slotBookingRepository.findAll({
          where: {
            student_id: _student?.id,
            status: {
              [Op.notIn]: [BookingStatus.CANCELLED, BookingStatus.EXPIRED],
            },
          },
        });
      }

      // Helper to return a common response, always includes booking data
      const commonResponse = (
        msg: string,
        stat: "success" | "error",
        dat: any = []
      ) => {
        return new DataResponseDto(
          { message: msg, status: stat, data: booking },
          stat === "success",
          msg
        );
      };

      if (!_student) {
        message = "Student not found";
        status = "error";
        data = [];
        // Always pass booking (empty array here)
        return new DataResponseDto(
          { message, status, data: booking },
          false,
          message
        );
      }

      if (createDto?.type === "new") {
        // Check for pending or expired bookings
        const hasPendingBooking = booking.some(
          (b: any) => b.status && b.status.toLowerCase() === "pending"
        );
        if (hasPendingBooking) {
          return commonResponse(
            "You already have a pending booking. Please complete or cancel it before creating a new appointment. ",
            // Below are your current bookings for your reference.
            "error",
            booking
          );
        }

        // Check for completed booking
        const hasCompletedBooking = booking.some(
          (b: any) => b.status && b.status.toLowerCase() === "completed"
        );
        if (hasCompletedBooking) {
          return commonResponse(
            "Our records show that you have already completed a booking. If you need to exchange, please select the Exchange Uniform option. ",
            // For your convenience, your previous booking details are shown below.
            "error",
            booking
          );
        }

        // If no pending, expired, or completed booking, allow to book now
        return commonResponse(
          "You are eligible to book a new appointment.",
          "success",
          booking
        );
      } else if (createDto?.type === "change") {
        if (booking && booking.length > 0) {
          // Check for completed booking
          const completedBooking: any = booking.find(
            (b: any) => b.status && b.status.toLowerCase() === "completed"
          );
          if (completedBooking) {
            return new DataResponseDto(
              {
                message:
                  "You may now proceed to the next step for a uniform change.",
                status: "success",
                data: booking,
              },
              true,
              "You may now proceed to the next step for a uniform change."
            );
          }

          // Check for pending booking
          const pendingBooking: any = booking.find(
            (b: any) => b.status && b.status.toLowerCase() === "pending"
          );
          if (pendingBooking) {
            return commonResponse(
              "You already have a future booking scheduled. Please complete your existing booking before requesting a uniform exchange.",
              // Your current booking details are provided below for your convenience.
              "error",
              booking
            );
          }

          // Check for expired booking
          const expiredBooking: any = booking.find(
            (b: any) => b.status && b.status.toLowerCase() === "expired"
          );
          if (expiredBooking) {
            return commonResponse(
              "Your previous booking has expired. Please book a new appointment to continue with your uniform change process.",
              "error",
              booking
            );
          }
        } else {
          // No booking found
          return new DataResponseDto(
            {
              message:
                "No previous bookings found. Please book a new appointment for your uniform",
              status: "error",
              data: booking,
            },
            false,
            "No previous bookings found. Please book a new appointment for your uniform"
          );
        }
      } else if (createDto?.type === "reschedule") {
        // Check if a pending or expired booking exists
        if (!booking || (Array.isArray(booking) && booking.length === 0)) {
          return new DataResponseDto(
            {
              message:
                "To reschedule an appointment. Please book a new appointment first.",
              status: "error",
              data: booking,
            },
            false,
            "To reschedule an appointment. Please book a new appointment first."
          );
        }

        // If a booking with status 'completed' exists, show already booked message
        const completedBooking = Array.isArray(booking)
          ? booking.find(
              (b: any) => b.status && b.status.toLowerCase() === "completed"
            )
          : booking?.status && booking.status.toLowerCase() === "completed"
          ? booking
          : null;

        if (completedBooking) {
          return new DataResponseDto(
            {
              message:
                "You have already booked and completed your appointment. If you need to exchange your uniform, please select the 'Exchange Uniform' option.",
              status: "error",
              data: booking,
            },
            false,
            "You have already booked and completed your appointment. If you need to exchange your uniform, please select the 'Exchange Uniform' option."
          );
        }

        // If a booking with status 'pending' or 'expired' exists, allow reschedule
        const pendingOrExpiredBooking = Array.isArray(booking)
          ? booking.find(
              (b: any) =>
                b.status &&
                (b.status.toLowerCase() === "pending" ||
                  b.status.toLowerCase() === "expired")
            )
          : booking?.status &&
            (booking.status.toLowerCase() === "pending" ||
              booking.status.toLowerCase() === "expired")
          ? booking
          : null;

        if (pendingOrExpiredBooking) {
          return new DataResponseDto(
            {
              message:
                "You have a pending or expired booking. You may proceed to reschedule your appointment. ",
              // Please review your booking details below and select a new slot as needed.
              status: "success",
              data: booking,
            },
            true,
            "You have a pending or expired booking. You may proceed to reschedule your appointment. "
            // Please review your booking details below and select a new slot as needed.
          );
        }

        // Fallback: If none of the above, ask to book
        return new DataResponseDto(
          {
            message:
              "No valid booking found. Please book a new appointment to proceed.",
            status: "error",
            data: booking,
          },
          false,
          "No valid booking found. Please book a new appointment to proceed."
        );
      }

      // Default/fallback response
      return new DataResponseDto(
        { message: "Student found", status: "success", data: booking },
        true,
        "Student found"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async downloadExcel(query: ExcelDownloadQueryDto, res: Response) {
    try {
      // Build where clause based on filters
      const whereClause: any = {};

      // Status filter
      if (query.status) {
        whereClause.status = query.status;
      }

      // Type filter
      if (query.type) {
        whereClause.type = query.type;
      }

      // Student ID filter
      if (query.student_id) {
        whereClause.student_id = query.student_id;
      }

      // Phone number filter
      if (query.phone_number) {
        whereClause.phone_number = { [Op.iLike]: `%${query.phone_number}%` };
      }

      // Email filter
      if (query.email) {
        whereClause.email = { [Op.iLike]: `%${query.email}%` };
      }

      // Handle slot date filtering
      let slotDateWhereClause: any = {};
      if (query.start_date || query.end_date) {
        const dateCondition = {};
        if (query.start_date) {
          dateCondition[Op.gte] = query.start_date;
        }
        if (query.end_date) {
          dateCondition[Op.lte] = query.end_date;
        }
        slotDateWhereClause.date = dateCondition;
      }

      // Fetch all slot bookings with related data
      const bookings = await this.slotBookingRepository.findAll({
        where: whereClause,
        include: [
          {
            model: StudentDetails,
            as: "student",
            attributes: ["id", "full_name", "father_phone", "mother_number"],
          },
          {
            model: Slot,
            as: "slot",
            attributes: [
              "slot_id",
              "date",
              "start_time",
              "end_time",
              "total_capacity",
              "allocated_for_change",
            ],
            where: slotDateWhereClause,
          },
        ],
        order: [
          ["slot", "date", "DESC"],
          ["createdAt", "DESC"],
        ],
      });

      // Create Excel workbook
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Slot Bookings");

      // Define columns
      worksheet.columns = [
        { header: "ID", key: "id", width: 36 },
        { header: "Student ID", key: "student_id", width: 36 },
        { header: "Student Name", key: "student_name", width: 20 },
        { header: "Father Phone", key: "father_phone", width: 15 },
        { header: "Mother Phone", key: "mother_phone", width: 15 },
        { header: "Phone Number", key: "phone_number", width: 15 },
        { header: "Email", key: "email", width: 25 },
        { header: "Slot ID", key: "slot_id", width: 36 },
        { header: "Slot Date", key: "slot_date", width: 12 },
        { header: "Start Time", key: "start_time", width: 10 },
        { header: "End Time", key: "end_time", width: 10 },
        { header: "Booking Type", key: "type", width: 12 },
        { header: "Status", key: "status", width: 10 },
        { header: "Scanned At", key: "scanned_at", width: 20 },
        {
          header: "Feedback Email Sent",
          key: "feedback_email_sent",
          width: 15,
        },
        { header: "Created At", key: "created_at", width: 20 },
        { header: "Updated At", key: "updated_at", width: 20 },
      ];

      // Style the header row
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFE0E0E0" },
      };

      // Add data rows
      bookings.forEach((booking, index) => {
        const row = worksheet.addRow({
          id: booking.id,
          student_id: booking.student_id || "",
          student_name: booking.student?.full_name || "",
          father_phone: booking.student?.father_phone || "",
          mother_phone: booking.student?.mother_number || "",
          phone_number: booking.phone_number || "",
          email: booking.email || "",
          slot_id: booking.slot_id,
          slot_date: booking.slot?.date
            ? moment(booking.slot.date).format("YYYY-MM-DD")
            : "",
          start_time: booking.slot?.start_time || "",
          end_time: booking.slot?.end_time || "",
          type: booking.type || "",
          status: booking.status || "",
          scanned_at: booking.scanned_at
            ? moment(booking.scanned_at).format("YYYY-MM-DD HH:mm:ss")
            : "",
          feedback_email_sent: booking.feedback_email_sent ? "Yes" : "No",
          created_at: moment(booking.createdAt).format("YYYY-MM-DD"),
          updated_at: moment(booking.updatedAt).format("YYYY-MM-DD HH:mm:ss"),
        });

        // Style the created_at column (column 16) with bold dark text
        const createdAtCell = row.getCell(16); // Created At column
        createdAtCell.font = { bold: true, color: { argb: "FF000000" } }; // Dark bold text
      });

      // Auto-fit columns
      worksheet.columns.forEach((column) => {
        if (column.key) {
          column.alignment = { vertical: "middle", horizontal: "left" };
        }
      });

      // Generate filename with timestamp
      const timestamp = moment().format("YYYY-MM-DD_HH-mm-ss");
      const filename = `slot_bookings_${timestamp}.xlsx`;

      // Set response headers
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
      );

      // Write to response
      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      console.error("Error generating Excel file:", error);
      throw new InternalServerErrorException("Failed to generate Excel file");
    }
  }

  async cancelAppointment(slot_id: string, body: { phone_number: string }) {
    try {
      const bookedSlot = await this.slotBookingRepository.findOne({
        where: {
          id: slot_id,
        },
        include: [{ model: Slot, as: "slot" }],
      });
      if (!bookedSlot) {
        throw new NotFoundException(`Slot with ID ${slot_id} not found`);
      }
      const updatedSlot = await this.slotBookingRepository.update(
        {
          status: BookingStatus.CANCELLED,
        },
        {
          where: {
            id: slot_id,
          },
        }
      );

      // Generate JWT token with slot
      const token = jwt.sign(
        {
          studentId: bookedSlot.student?.student_id || null,
          phoneNumber: bookedSlot.phone_number,
        },
        "SECRET_123#456",
        { expiresIn: "1h" }
      );

      let _url = `${process.env.WEB_URL}`;

      // Format times to 12-hour format
      const startTime12hr = moment(
        bookedSlot?.slot.start_time,
        "HH:mm:ss"
      ).format("hh:mm A");
      const endTime12hr = moment(bookedSlot?.slot.end_time, "HH:mm:ss").format(
        "hh:mm A"
      );

      let caption = `⚠️ *Your appointment has been cancelled.*\n\n`;
      caption += `🗓️ *Cancelled Appointment Details:*\n`;

      caption += `• Date: *${moment(
        bookedSlot?.slot?.date,
        "YYYY-MM-DD"
      ).format("DD-MM-YYYY")}*\n`;

      caption += `• Time: *${startTime12hr} - ${endTime12hr}*\n`;

      caption += `📌 *Need a new appointment ?*\n`;
      caption += `You can easily book a new appointment by clicking the below link\n\n${_url}\n\n`;

      caption += `For any questions or assistance, please contact us at ${
        process.env.CONTACT_NUMBER || "Appointments@ags.edu.sa"
      }.\n\n`;
      caption += `💡 Quick tip: To activate the links above, please reply to this message with the word AGS.\n\n`;
      caption += `Thank You\n`;
      caption += `*AGS - Team*`;

      if (body.phone_number) {
        await this.sendWhatsAppMessage(body.phone_number, caption);
      }

      return new DataResponseDto(
        updatedSlot,
        true,
        "Slot cancelled successfully"
      );
    } catch (error) {
      console.log(`Error cancelling slot: ${error.message}`);
      throw new InternalServerErrorException(getErrorMessage(error));
    }
  }

  async findByStudentId(student_id: string) {
    try {
      const student = await StudentDetails.findOne({
        where: {
          [Op.or]: [
            { student_id: student_id },
            { father_phone: student_id },
            { mother_number: student_id },
            { father_email: student_id },
            { mother_email: student_id },
          ],
        },
      });
      if (!student) {
        throw new NotFoundException(`Student with ID ${student_id} not found`);
      }
      const bookings = await this.slotBookingRepository.findAll({
        where: { student_id: student.id, status: BookingStatus.PENDING },
        include: [
          { model: Slot, as: "slot" },
          {
            model: StudentDetails,
            as: "student",
            attributes: ["student_id"],
          },
        ],
      });
      return new DataResponseDto(
        bookings,
        true,
        "Bookings fetched successfully"
      );
    } catch (error) {
      console.log(`Error fetching bookings by student ID: ${error}`);
      throw new InternalServerErrorException(getErrorMessage(error));
    }
  }

  private generateNewAppointmentEmailTemplate(
    booking: SlotBooking,
    slot: Slot,
    bookingUrl: string
  ): string {
    const formattedDate = new Date(slot.date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Format times to 12-hour format
    const startTime12hr = moment(slot.start_time, "HH:mm:ss").format("hh:mm A");
    const endTime12hr = moment(slot.end_time, "HH:mm:ss").format("hh:mm A");
    const slotTime = `${startTime12hr} - ${endTime12hr}`;

    return `
      <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
              <h2 style="color: #dc3545; text-align: center; margin: 0;">🏫 AGS - Book New Appointment</h2>
            </div>
            
            <p>Dear ${
              booking.email ? booking.email.split("@")[0] : "Student"
            },</p>
            
            <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; padding: 15px; margin: 20px 0;">
              <h3 style="color: #856404; margin-top: 0;">⚠️ Your Previous Appointment was Cancelled</h3>
              <p style="margin: 5px 0;"><strong>Date:</strong> ${formattedDate}</p>
              <p style="margin: 5px 0;"><strong>Time:</strong> ${slotTime}</p>
              <p style="margin: 5px 0;"><strong>Booking ID:</strong> ${
                booking.id
              }</p>
            </div>
            
            <div style="background-color: #d1ecf1; border: 1px solid #bee5eb; border-radius: 5px; padding: 15px; margin: 20px 0;">
              <h3 style="color: #0c5460; margin-top: 0;">📅 Book Your New Appointment</h3>
              <p>Don't worry! You can easily schedule a new appointment at your convenience.</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${bookingUrl}" 
                 style="background-color: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-size: 16px; font-weight: bold; display: inline-block;">
                📅 Book New Appointment
              </a>
            </div>
            
            <div style="background-color: #f8f9fa; border-left: 4px solid #007bff; padding: 15px; margin: 20px 0;">
              <h4 style="color: #495057; margin-top: 0;">📞 Need Help?</h4>
              <p style="margin: 5px 0;">For any questions or assistance, please contact us at:</p>
              <p style="margin: 5px 0;"><strong>${
                process.env.CONTACT_NUMBER || "Appointments@ags.edu.sa"
              }</strong></p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6;">
              <p style="color: #6c757d; margin: 0;">Thank You</p>
              <p style="color: #007bff; font-weight: bold; margin: 5px 0;">AGS - Team</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}
