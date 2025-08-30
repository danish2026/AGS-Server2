import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import {
  CreateTicketSlaTrackingDto,
  QueryTicketSlaTrackingDto,
  UpdateTicketSlaTrackingDto,
} from "./dto/ticket_sla_tracking.dto";
import { TicketSlaTracking } from "./ticket_sla_tracking.entity";

@Injectable()
export class TicketSlaTrackingService {
  constructor(
    @Inject("TicketSlaTrackingRepository")
    private readonly ticketSlaTrackingRepository: typeof TicketSlaTracking
  ) {}

  async create(createDto: CreateTicketSlaTrackingDto) {
    try {
      const tracking = await this.ticketSlaTrackingRepository.create(createDto);
      return new DataResponseDto(
        tracking,
        true,
        "Ticket SLA tracking created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryTicketSlaTrackingDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } =
        await this.ticketSlaTrackingRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Ticket SLA trackings retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const tracking = await this.ticketSlaTrackingRepository.findByPk(id);
      if (!tracking)
        throw new NotFoundException("Ticket SLA tracking not found");
      return new DataResponseDto(
        tracking,
        true,
        "Ticket SLA tracking retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateTicketSlaTrackingDto) {
    try {
      const tracking = await this.ticketSlaTrackingRepository.findByPk(id);
      if (!tracking)
        throw new NotFoundException("Ticket SLA tracking not found");
      await tracking.update(updateDto);
      return new DataResponseDto(
        tracking,
        true,
        "Ticket SLA tracking updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const tracking = await this.ticketSlaTrackingRepository.findByPk(id);
      if (!tracking)
        throw new NotFoundException("Ticket SLA tracking not found");
      await tracking.destroy();
      return new DataResponseDto(
        null,
        true,
        "Ticket SLA tracking deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
