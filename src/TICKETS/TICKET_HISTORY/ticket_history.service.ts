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
  CreateTicketHistoryDto,
  QueryTicketHistoryDto,
  UpdateTicketHistoryDto,
} from "./dto/ticket_history.dto";
import { TicketHistory } from "./ticket_history.entity";

@Injectable()
export class TicketHistoryService {
  constructor(
    @Inject("TicketHistoryRepository")
    private readonly ticketHistoryRepository: typeof TicketHistory
  ) {}

  async create(createDto: CreateTicketHistoryDto) {
    try {
      const history = await this.ticketHistoryRepository.create(createDto);
      return new DataResponseDto(
        history,
        true,
        "Ticket history created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryTicketHistoryDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } =
        await this.ticketHistoryRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Ticket histories retrieved successfully",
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
      const history = await this.ticketHistoryRepository.findByPk(id);
      if (!history) throw new NotFoundException("Ticket history not found");
      return new DataResponseDto(
        history,
        true,
        "Ticket history retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateTicketHistoryDto) {
    try {
      const history = await this.ticketHistoryRepository.findByPk(id);
      if (!history) throw new NotFoundException("Ticket history not found");
      await history.update(updateDto);
      return new DataResponseDto(
        history,
        true,
        "Ticket history updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const history = await this.ticketHistoryRepository.findByPk(id);
      if (!history) throw new NotFoundException("Ticket history not found");
      await history.destroy();
      return new DataResponseDto(
        null,
        true,
        "Ticket history deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
