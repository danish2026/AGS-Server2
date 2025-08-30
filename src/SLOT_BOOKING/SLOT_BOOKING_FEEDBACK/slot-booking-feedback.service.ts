import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { Op } from "sequelize";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { SlotBooking } from "../BOOKING_SLOT/slot-booking.entity";
import { StudentDetails } from "../../STUDENT_DETAILS/student_details.entity";
import {
  SlotBookingFeedback,
  FeedbackStatus,
} from "./slot-booking-feedback.entity";
import { CreateSlotBookingFeedbackDto } from "./dto/slot-booking-feedback-create.dto";
import { UpdateSlotBookingFeedbackDto } from "./dto/slot-booking-feedback-update.dto";
import { SlotBookingFeedbackPaginationDto } from "./dto/slot-booking-feedback-pagination.dto";

@Injectable()
export class SlotBookingFeedbackService {
  constructor(
    @Inject("SlotBookingFeedbackRepository")
    private readonly feedbackRepository: typeof SlotBookingFeedback
  ) {}

  async create(
    createFeedbackDto: CreateSlotBookingFeedbackDto
  ): Promise<DataResponseDto> {
    try {
      // Check if booking exists
      const booking = await SlotBooking.findByPk(createFeedbackDto.booking_id);
      if (!booking) {
        throw new NotFoundException("Slot booking not found");
      }

      // Check if feedback already exists for this booking
      const existingFeedback = await this.feedbackRepository.findOne({
        where: { booking_id: createFeedbackDto.booking_id },
      });

      // if (existingFeedback) {
      //   throw new ConflictException("Feedback already submitted");
      // }

      // Enforce feedback submission flow:
      // - Only one initial feedback (is_initial_feedback: true) per booking
      // - Only one final feedback (is_initial_feedback: false or null) per booking
      // - If a final feedback exists, do not allow initial feedback again

      if (createFeedbackDto?.is_initial_feedback) {
        // User is submitting initial feedback
        // If a final feedback already exists, do not allow initial feedback
        if (
          existingFeedback &&
          (existingFeedback.is_initial_feedback === false ||
            existingFeedback.is_initial_feedback === null)
        ) {
          throw new ConflictException(
            "Cannot submit initial feedback after final feedback has been submitted"
          );
        }
      } else {
        // User is submitting final feedback
        // If two feedbacks already exist (should not happen), block
        const feedbacks = await this.feedbackRepository.findAll({
          where: { booking_id: createFeedbackDto.booking_id },
        });
        if (feedbacks.length >= 2) {
          throw new ConflictException(
            "Maximum feedback submissions reached for this booking"
          );
        }
        // If a final feedback already exists, block
        if (
          existingFeedback &&
          (existingFeedback.is_initial_feedback === false ||
            existingFeedback.is_initial_feedback === null)
        ) {
          throw new ConflictException(
            "Final feedback already submitted for this booking"
          );
        }
      }

      // Calculate average rating
      const totalRating =
        createFeedbackDto.overall_experience +
        createFeedbackDto.service_team +
        createFeedbackDto.waiting_time +
        createFeedbackDto.appointment_system;

      const averageRating = totalRating / 4;

      // Use student_id from booking if not provided
      const studentId = createFeedbackDto.student_id || booking.student_id;

      const feedback = await this.feedbackRepository.create({
        ...createFeedbackDto,
        student_id: studentId,
        average_rating: averageRating,
      });

      const feedbackWithRelations = await this.feedbackRepository.findByPk(
        feedback.id,
        {
          include: [
            {
              model: SlotBooking,
              as: "booking",
            },
            {
              model: StudentDetails,
              as: "student",
            },
          ],
        }
      );

      return new DataResponseDto(
        feedbackWithRelations,
        true,
        "Feedback submitted successfully"
      );
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to create feedback: ${error.message}`
      );
    }
  }

  async findAll(
    paginationDto: SlotBookingFeedbackPaginationDto
  ): Promise<PaginatedDataResponseDto> {
    try {
      const {
        page = 1,
        take = 10,
        booking_id,
        student_id,
        status,
        created_from,
        created_to,
        min_rating,
        max_rating,
        search,
        is_initial_feedback,
        overall_experience,
      } = paginationDto;

      const offset = (page - 1) * take;
      const whereClause: any = {};

      if (booking_id) {
        whereClause.booking_id = booking_id;
      }

      if (overall_experience) {
        whereClause.overall_experience = overall_experience;
      }

      if (student_id) {
        whereClause.student_id = student_id;
      }

      if (status) {
        whereClause.status = status;
      }

      if (is_initial_feedback === true) {
        whereClause.is_initial_feedback = true;
      } else {
        whereClause.is_initial_feedback = false;
      }

      if (created_from || created_to) {
        whereClause.createdAt = {};
        if (created_from) {
          whereClause.createdAt[Op.gte] = new Date(created_from);
        }
        if (created_to) {
          whereClause.createdAt[Op.lte] = new Date(created_to);
        }
      }

      if (min_rating !== undefined) {
        whereClause.average_rating = {
          ...whereClause.average_rating,
          [Op.gte]: min_rating,
        };
      }

      if (max_rating !== undefined) {
        whereClause.average_rating = {
          ...whereClause.average_rating,
          [Op.lte]: max_rating,
        };
      }

      let studentWhereClause: any = {};
      if (search) {
        studentWhereClause.student_id = {
          [Op.like]: `%${search}%`,
        };
      }

      const { rows: feedback, count: totalItems } =
        await this.feedbackRepository.findAndCountAll({
          where: whereClause,
          include: [
            {
              model: SlotBooking,
              as: "booking",
            },
            {
              model: StudentDetails,
              as: "student",
              where: studentWhereClause,
              required: true,
            },
          ],
          limit: take,
          offset,
          order: [["createdAt", "DESC"]],
        });

      return new PaginatedDataResponseDto(
        feedback,
        true,
        "Feedback retrieved successfully",
        totalItems,
        feedback.length,
        take,
        page
      );
    } catch (error) {
      throw new BadRequestException(
        `Failed to retrieve feedback: ${error.message}`
      );
    }
  }

  async findAllInitialFeedback(): Promise<{
    summary: { [rating: number]: number };
  }> {
    const feedbacks = await this.feedbackRepository.findAll({
      attributes: ["overall_experience"],
      where: { is_initial_feedback: true },
      raw: true,
    });

    // Count ratings from 1 to 5 (rounded)
    const summary: { [rating: number]: number } = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };
    for (const feedback of feedbacks) {
      if (
        feedback.overall_experience !== null &&
        feedback.overall_experience !== undefined
      ) {
        // Round to nearest integer between 1 and 5
        let rounded = Math.round(Number(feedback.overall_experience));
        if (rounded < 1) rounded = 1;
        if (rounded > 5) rounded = 5;
        if (summary[rounded] !== undefined) {
          summary[rounded]++;
        }
      }
    }

    return { summary };
  }

  async findOne(id: string): Promise<DataResponseDto> {
    try {
      const feedback = await this.feedbackRepository.findByPk(id, {
        include: [
          {
            model: SlotBooking,
            as: "booking",
          },
          {
            model: StudentDetails,
            as: "student",
          },
        ],
      });

      if (!feedback) {
        throw new NotFoundException("Feedback not found");
      }

      return new DataResponseDto(
        feedback,
        true,
        "Feedback retrieved successfully"
      );
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to retrieve feedback: ${error.message}`
      );
    }
  }

  async findByBookingId(bookingId: string): Promise<DataResponseDto> {
    try {
      const feedback = await this.feedbackRepository.findOne({
        where: { booking_id: bookingId },
        include: [
          {
            model: SlotBooking,
            as: "booking",
          },
          {
            model: StudentDetails,
            as: "student",
          },
        ],
      });

      if (!feedback) {
        throw new NotFoundException("Feedback not found for this booking");
      }

      return new DataResponseDto(
        feedback,
        true,
        "Feedback retrieved successfully"
      );
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to retrieve feedback: ${error.message}`
      );
    }
  }

  async update(
    id: string,
    updateFeedbackDto: UpdateSlotBookingFeedbackDto
  ): Promise<DataResponseDto> {
    try {
      const feedback = await this.feedbackRepository.findByPk(id);
      if (!feedback) {
        throw new NotFoundException("Feedback not found");
      }

      // Recalculate average rating if any rating fields are updated
      let averageRating = feedback.average_rating;
      if (
        updateFeedbackDto.overall_experience ||
        updateFeedbackDto.service_team ||
        updateFeedbackDto.waiting_time ||
        updateFeedbackDto.appointment_system
      ) {
        const overallExp =
          updateFeedbackDto.overall_experience || feedback.overall_experience;
        const serviceTeam =
          updateFeedbackDto.service_team || feedback.service_team;
        const waitingTime =
          updateFeedbackDto.waiting_time || feedback.waiting_time;
        const appointmentSys =
          updateFeedbackDto.appointment_system || feedback.appointment_system;

        averageRating =
          (overallExp + serviceTeam + waitingTime + appointmentSys) / 4;
      }

      await feedback.update({
        ...updateFeedbackDto,
        average_rating: averageRating,
      });

      const updatedFeedback = await this.feedbackRepository.findByPk(id, {
        include: [
          {
            model: SlotBooking,
            as: "booking",
          },
          {
            model: StudentDetails,
            as: "student",
          },
        ],
      });

      return new DataResponseDto(
        updatedFeedback,
        true,
        "Feedback updated successfully"
      );
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to update feedback: ${error.message}`
      );
    }
  }

  async remove(id: string): Promise<DataResponseDto> {
    try {
      const feedback = await this.feedbackRepository.findByPk(id);
      if (!feedback) {
        throw new NotFoundException("Feedback not found");
      }

      await feedback.destroy();

      return new DataResponseDto(null, true, "Feedback deleted successfully");
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to delete feedback: ${error.message}`
      );
    }
  }

  async getFeedbackStats(): Promise<DataResponseDto> {
    try {
      const stats = await this.feedbackRepository.findAll({
        attributes: [
          [
            this.feedbackRepository.sequelize.fn(
              "COUNT",
              this.feedbackRepository.sequelize.col("id")
            ),
            "total_feedback",
          ],
          [
            this.feedbackRepository.sequelize.fn(
              "AVG",
              this.feedbackRepository.sequelize.col("overall_experience")
            ),
            "avg_overall_experience",
          ],
          [
            this.feedbackRepository.sequelize.fn(
              "AVG",
              this.feedbackRepository.sequelize.col("service_team")
            ),
            "avg_service_team",
          ],
          [
            this.feedbackRepository.sequelize.fn(
              "AVG",
              this.feedbackRepository.sequelize.col("waiting_time")
            ),
            "avg_waiting_time",
          ],
          [
            this.feedbackRepository.sequelize.fn(
              "AVG",
              this.feedbackRepository.sequelize.col("appointment_system")
            ),
            "avg_appointment_system",
          ],
          [
            this.feedbackRepository.sequelize.fn(
              "AVG",
              this.feedbackRepository.sequelize.col("average_rating")
            ),
            "overall_average",
          ],
        ],
        raw: true,
      });

      const statusStats = await this.feedbackRepository.findAll({
        attributes: [
          "status",
          [
            this.feedbackRepository.sequelize.fn(
              "COUNT",
              this.feedbackRepository.sequelize.col("id")
            ),
            "count",
          ],
        ],
        group: ["status"],
        raw: true,
      });

      return new DataResponseDto(
        {
          summary: stats[0],
          status_breakdown: statusStats,
        },
        true,
        "Feedback statistics retrieved successfully"
      );
    } catch (error) {
      throw new BadRequestException(
        `Failed to retrieve feedback statistics: ${error.message}`
      );
    }
  }
}
