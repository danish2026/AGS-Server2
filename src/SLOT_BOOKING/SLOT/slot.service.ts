import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import {
  BookingStatus,
  BookingType,
  SlotBooking,
} from "../BOOKING_SLOT/slot-booking.entity";

import { UpdateSlotDto } from "./dto/update-slot.dto";
import { Slot } from "./slot.entity";
import { Op, Sequelize } from "sequelize";
import { StudentDetails } from "../../STUDENT_DETAILS/student_details.entity";

@Injectable()
export class SlotService {
  private readonly logger = new Logger(SlotService.name);
  constructor(
    @Inject("Slot")
    private readonly slotRepository: typeof Slot
  ) {}

  async create(createSlotDto: any) {
    try {
      // Check if it's an array of slots or single slot
      if ("slots" in createSlotDto) {
        // Handle array of slots
        return await this.createMultipleSlots(createSlotDto.slots);
      } else {
        // Handle single slot
        return await this.createSingleSlot(createSlotDto);
      }
    } catch (error) {
      this.logger.error(`Error creating slot(s): ${error.message}`);
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new UnauthorizedException("Failed to create slot(s)");
    }
  }

  private async createSingleSlot(createSlotDto: any) {
    const existingSlot = await this.slotRepository.findOne({
      where: {
        date: createSlotDto.date,
        start_time: createSlotDto.start_time,
        end_time: createSlotDto.end_time,
      },
    });

    if (existingSlot) {
      throw new ConflictException(
        "A slot already exists for this date and time"
      );
    }

    // Convert string values to numbers for database storage
    const slotData = {
      ...createSlotDto,
      duration: createSlotDto.duration,
      total_capacity: createSlotDto.total_capacity
        ? parseInt(createSlotDto.total_capacity)
        : undefined,
      allocated_for_change: createSlotDto.allocated_for_change
        ? parseInt(createSlotDto.allocated_for_change)
        : undefined,
      reschedule_count: createSlotDto.reschedule_count
        ? parseInt(createSlotDto.reschedule_count)
        : undefined,
    };

    const slot = await this.slotRepository.create(slotData);

    return new DataResponseDto(slot, true, "Slot created successfully");
  }

  private async createMultipleSlots(slots: any[]) {
    const createdSlots = [];
    const errors = [];

    // Check for existing slots first
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const existingSlot = await this.slotRepository.findOne({
        where: {
          date: slot.date,
          start_time: slot.start_time,
          end_time: slot.end_time,
        },
      });

      if (existingSlot) {
        errors.push({
          index: i,
          error: `A slot already exists for date ${slot.date} and time ${slot.start_time}-${slot.end_time}`,
          data: slot,
        });
      }
    }

    // If there are conflicts, return all errors
    if (errors.length > 0) {
      throw new ConflictException({
        message: "Some slots already exist",
        errors,
      });
    }

    // Convert string values to numbers for database storage
    const processedSlots = slots.map((slot) => ({
      ...slot,
      duration: slot.duration,
      total_capacity: slot.total_capacity
        ? parseInt(slot.total_capacity)
        : undefined,
      allocated_for_change: slot.allocated_for_change
        ? parseInt(slot.allocated_for_change)
        : undefined,
      reschedule_count: slot.reschedule_count
        ? parseInt(slot.reschedule_count)
        : undefined,
    }));

    // Create all slots in a transaction using bulkCreate for better performance
    const transaction = await this.slotRepository.sequelize.transaction();

    try {
      const createdSlotsData = await this.slotRepository.bulkCreate(
        processedSlots as any[],
        {
          transaction,
          returning: true,
        }
      );

      await transaction.commit();

      return new DataResponseDto(
        createdSlotsData,
        true,
        `Successfully created ${createdSlotsData.length} slots`
      );
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async findAll(filter?: {
    date?: string;
    type?: string;
    student_id?: string;
    time?: string;
  }) {
    try {
      // Get current date and time
      const now = new Date();
      const currentDate = now.toISOString().slice(0, 10); // "YYYY-MM-DD"
      // const currentTime = now.toTimeString().slice(0, 5); // "HH:MM"

      const whereCase: any = {};

      if (filter?.date) {
        whereCase.date = filter.date;

        // For current date, show only active and future slots
        if (filter.date === currentDate) {
          if (filter?.time) {
            console.log("filter.time", filter.time);
            whereCase[Op.or] = [
              {
                start_time: { [Op.gt]: filter.time }, // Future slots
              },
              {
                start_time: { [Op.lte]: filter.time }, // Active slots
                end_time: { [Op.gt]: filter.time },
              },
            ];
          }
        }
      }

      let slots;

      if (filter?.student_id) {
        // Get slots excluding those where student already has bookings
        const student = await StudentDetails.findOne({
          where: {
            [Op.and]: [
              {
                [Op.or]: [
                  { student_id: filter?.student_id },
                  { father_phone: filter?.student_id },
                  { mother_number: filter?.student_id },
                  { father_email: filter?.student_id },
                  { mother_email: filter?.student_id },
                ],
              },
            ],
          },
        });
        slots = await this.slotRepository.findAll({
          where: {
            ...whereCase,
            slot_id: {
              [Op.notIn]: Sequelize.literal(`(
                SELECT slot_id FROM "SLOT_BOOKINGS" 
                WHERE student_id = '${student.id}' 
                AND status IN ('${BookingStatus.PENDING}', '${BookingStatus.COMPLETED}')
              )`),
            },
          },
          order: [["start_time", "ASC"]],
        });
      } else {
        slots = await this.slotRepository.findAll({
          where: whereCase,
          order: [["start_time", "ASC"]],
        });
      }

      const availableSlots = [];

      for (const slot of slots) {
        let whereBooking: any = {
          slot_id: slot.slot_id,
          status: {
            [Op.in]: [BookingStatus.PENDING, BookingStatus.COMPLETED],
          },
        };
        const bookedSlots = await SlotBooking.findAll({
          where: whereBooking,
          include: [
            {
              model: Slot,
              as: "slot",
              where: filter?.date ? { date: filter.date } : undefined,
              attributes: ["start_time", "end_time"],
            },
          ],
        });

        let bookedCount = bookedSlots?.length;

        let displayCapacity = slot.total_capacity;

        if (filter.type === BookingType.CHANGE) {
          const uniformExchangeBookedCount = bookedSlots.filter(
            (booking) => booking.type === BookingType.CHANGE
          ).length;
        
          const availableUniformExchangeCount = slot.allocated_for_change || 0; 
        
          // Adjust values for CHANGE type
          bookedCount = uniformExchangeBookedCount;
          displayCapacity = availableUniformExchangeCount;
        }

        if (Number(bookedCount) < Number(displayCapacity)) {
          availableSlots.push({
            ...slot.toJSON(),
            is_booked: bookedCount > 0,
            booked_count: bookedCount,
            total_capacity: displayCapacity
          });
        }
      }

      return new DataResponseDto(
        availableSlots,
        true,
        "Available slots retrieved successfully"
      );
    } catch (error) {
      this.logger.error(`Error finding slots: ${error.message}`);
      throw new InternalServerErrorException(error.message);
    }
  }

  async findAllSlots(filter?: { date?: string; page?: number; take?: number }) {
    try {
      const page = filter?.page || 1;
      const take = filter?.take || 10;
      const skip = (page - 1) * take;

      const where: any = {};
      if (filter?.date) {
        where.date = filter.date;
      }

      const { rows: slots, count: total } =
        await this.slotRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [
            ["date", "ASC"],
            ["start_time", "ASC"],
          ],
        });

      if (!slots || slots.length === 0) {
        return new PaginatedDataResponseDto(
          [],
          true,
          "No slots found",
          0,
          0,
          take,
          page
        );
      }

      const slotsWithStatus = [];

      for (const slot of slots) {
        const bookedSlots = await SlotBooking.findAll({
          where: {
            slot_id: slot.slot_id,
            status: {
              [Op.in]: [BookingStatus.PENDING, BookingStatus.COMPLETED],
            },
          },
          include: [
            {
              model: Slot,
              as: "slot",
              where: filter?.date ? { date: filter.date } : undefined,
              attributes: ["start_time", "end_time"],
            },
          ],
        });

        const totalSlots = Number(slot.total_capacity) + Number(slot.reschedule_count);
        const isBooked = bookedSlots.length >= totalSlots;

        slotsWithStatus.push({
          ...slot.toJSON(),
          status: isBooked ? "booked" : "available",
          booked_count: bookedSlots.length,
          available_capacity: totalSlots
            ? totalSlots - bookedSlots.length
            : null,
        });
      }

      return new PaginatedDataResponseDto(
        slotsWithStatus,
        true,
        "Slots with status retrieved successfully",
        total,
        slotsWithStatus.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error finding slots: ${error.message}`);
      throw new BadRequestException(error.message);
    }
  }

  async findOne(slot_id: string) {
    try {
      const slot = await this.slotRepository.findByPk(slot_id);
      if (!slot) {
        throw new NotFoundException(`Slot with ID ${slot_id} not found`);
      }

      // Get booked slots for this specific slot
      const bookedSlots = await SlotBooking.findAll({
        where: {
          slot_id: slot.slot_id,
        },
        include: [
          {
            model: Slot,
            as: "slot",
            where: { date: slot.date },
            attributes: ["start_time", "end_time"],
          },
        ],
      });

      const isBooked = bookedSlots.length > 0;

      return {
        success: true,
        message: "Slot fetched successfully",
        data: {
          ...slot.toJSON(),
          is_booked: isBooked,
          booked_count: bookedSlots.length,
          available_capacity: slot.total_capacity
            ? slot.total_capacity - bookedSlots.length
            : null,
        },
      };
    } catch (error) {
      this.logger.error(`Error fetching slot: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }

  async update(slot_id: string, updateSlotDto: UpdateSlotDto) {
    try {
      const slot = await this.slotRepository.findByPk(slot_id);
      if (!slot) {
        throw new NotFoundException(`Slot with ID ${slot_id} not found`);
      }
      await slot.update(updateSlotDto);
      return {
        success: true,
        message: "Slot updated successfully",
        data: slot,
      };
    } catch (error) {
      this.logger.error(`Error updating slot: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }

  async remove(slot_id: string) {
    try {
      const slot = await this.slotRepository.findByPk(slot_id);
      if (!slot) {
        throw new NotFoundException(`Slot with ID ${slot_id} not found`);
      }
      await slot.destroy();
      return { success: true, message: "Slot deleted successfully" };
    } catch (error) {
      this.logger.error(`Error deleting slot: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }
}
