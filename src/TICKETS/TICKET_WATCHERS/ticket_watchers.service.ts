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
  CreateTicketWatcherDto,
  QueryTicketWatcherDto,
  UpdateTicketWatcherDto,
} from "./dto/ticket_watchers.dto";
import { TicketWatchers } from "./ticket_watchers";

@Injectable()
export class TicketWatchersService {
  constructor(
    @Inject("TicketWatchersRepository")
    private readonly ticketWatchersRepository: typeof TicketWatchers
  ) {}

  async create(createDto: CreateTicketWatcherDto) {
    try {
      const watcher = await this.ticketWatchersRepository.create(createDto);
      return new DataResponseDto(
        watcher,
        true,
        "Ticket watcher created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryTicketWatcherDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } =
        await this.ticketWatchersRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Ticket watchers retrieved successfully",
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
      const watcher = await this.ticketWatchersRepository.findByPk(id);
      if (!watcher) throw new NotFoundException("Ticket watcher not found");
      return new DataResponseDto(
        watcher,
        true,
        "Ticket watcher retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateTicketWatcherDto) {
    try {
      const watcher = await this.ticketWatchersRepository.findByPk(id);
      if (!watcher) throw new NotFoundException("Ticket watcher not found");
      await watcher.update(updateDto);
      return new DataResponseDto(
        watcher,
        true,
        "Ticket watcher updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const watcher = await this.ticketWatchersRepository.findByPk(id);
      if (!watcher) throw new NotFoundException("Ticket watcher not found");
      await watcher.destroy();
      return new DataResponseDto(
        null,
        true,
        "Ticket watcher deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
