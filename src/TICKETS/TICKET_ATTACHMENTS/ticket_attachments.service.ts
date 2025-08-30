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
  CreateTicketAttachmentDto,
  QueryTicketAttachmentDto,
} from "./dto/ticket_attachments.dto";
import { TicketAttachments } from "./ticket_attachments.entity";

@Injectable()
export class TicketAttachmentsService {
  constructor(
    @Inject("TicketAttachmentsRepository")
    private readonly ticketAttachmentsRepository: typeof TicketAttachments
  ) {}

  async create(createDto: CreateTicketAttachmentDto) {
    try {
      const attachment = await this.ticketAttachmentsRepository.create(
        createDto
      );
      return new DataResponseDto(
        attachment,
        true,
        "Attachment created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryTicketAttachmentDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } =
        await this.ticketAttachmentsRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["uploaded_on", order]],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Attachments retrieved successfully",
        count,
        rows.length,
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
      const attachment = await this.ticketAttachmentsRepository.findByPk(id);
      if (!attachment) throw new NotFoundException("Attachment not found");
      return new DataResponseDto(
        attachment,
        true,
        "Attachment retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const attachment = await this.ticketAttachmentsRepository.findByPk(id);
      if (!attachment) throw new NotFoundException("Attachment not found");
      await attachment.destroy();
      return new DataResponseDto(null, true, "Attachment deleted successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
