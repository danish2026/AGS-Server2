import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../shared/dto/data-response-dto";
import {
  CreateStudentDetailsDto,
  QueryStudentDetailsDto,
  UpdateStudentDetailsDto,
} from "./dto/student_details.dto";
import { StudentDetails } from "./student_details.entity";
import { SlotBooking } from "../SLOT_BOOKING/BOOKING_SLOT/slot-booking.entity";
import { Slot } from "../SLOT_BOOKING/SLOT/slot.entity";

@Injectable()
export class StudentDetailsService {
  constructor(
    @Inject("StudentDetailsRepository")
    private readonly repository: typeof StudentDetails
  ) {}

  async findAll(paginationDto: QueryStudentDetailsDto) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        student_id,
        full_name,
        grade,
        father_phone,
        mother_number,
      } = paginationDto;

      const where: any = {};

      if (student_id) where.student_id = { [Op.iLike]: `%${student_id}%` };
      if (full_name) where.full_name = { [Op.iLike]: `%${full_name}%` };
      if (grade) where.grade = { [Op.iLike]: `%${grade}%` };
      if (father_phone)
        where.father_phone = { [Op.iLike]: `%${father_phone}%` };
      if (mother_number)
        where.mother_number = { [Op.iLike]: `%${mother_number}%` };

      if (search) {
        where[Op.or] = [
          { student_id: { [Op.iLike]: `%${search}%` } },
          { full_name: { [Op.iLike]: `%${search}%` } },
          { father_phone: { [Op.iLike]: `%${search}%` } },
          { father_email: { [Op.iLike]: `%${search}%` } },
          { mother_number: { [Op.iLike]: `%${search}%` } },
          { mother_email: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.repository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          distinct: true,
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Student details retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const studentDetails = await this.repository.findOne({
        where: { id },
        include: [
          {
            model: SlotBooking,
            as: "slot_bookings",
            attributes: ["status", "type", "phone_number", "createdAt", "scanned_at"],
            include: [
              {
                model: Slot,
                as: "slot",
                attributes: ["date", "start_time", "end_time"],
              },
            ],
          },
        ],
      });

      if (!studentDetails) {
        throw new NotFoundException("Student details not found");
      }

      return new DataResponseDto(
        studentDetails,
        true,
        "Student details retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createDto: CreateStudentDetailsDto) {
    try {
      // Check if student_id already exists
      const exists = await this.repository.findOne({
        where: { student_id: createDto.student_id },
      });

      if (exists) {
        throw new ConflictException("Student with this ID already exists");
      }

      const studentDetails = await this.repository.create(createDto);

      return new DataResponseDto(
        studentDetails,
        true,
        "Student details created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateStudentDetailsDto) {
    try {
      const studentDetails = await this.repository.findByPk(id);
      if (!studentDetails) {
        throw new NotFoundException("Student details not found");
      }

      // Check for duplicate student_id if updating
      if (updateDto.student_id) {
        const exists = await this.repository.findOne({
          where: {
            student_id: updateDto.student_id,
            id: { [Op.ne]: id },
          },
        });
        if (exists) {
          throw new ConflictException("Student with this ID already exists");
        }
      }

      await studentDetails.update(updateDto);

      return new DataResponseDto(
        studentDetails,
        true,
        "Student details updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const studentDetails = await this.repository.findByPk(id);
      if (!studentDetails) {
        throw new NotFoundException("Student details not found");
      }

      await studentDetails.destroy();

      return new DataResponseDto(
        null,
        true,
        "Student details deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
