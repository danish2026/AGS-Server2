import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { TicketAttachmentsService } from "./ticket_attachments.service";
import {
  CreateTicketAttachmentDto,
  QueryTicketAttachmentDto,
} from "./dto/ticket_attachments.dto";

@ApiTags("Ticket Attachments")
@Controller("ticket-attachments")
@ApiBearerAuth()
export class TicketAttachmentsController {
  constructor(
    private readonly ticketAttachmentsService: TicketAttachmentsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new ticket attachment" })
  async create(@Body() createDto: CreateTicketAttachmentDto) {
    return this.ticketAttachmentsService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all ticket attachments" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryTicketAttachmentDto) {
    return this.ticketAttachmentsService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get ticket attachment by ID" })
  async findOne(@Param("id") id: string) {
    return this.ticketAttachmentsService.findOne(id);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete ticket attachment" })
  async remove(@Param("id") id: string) {
    return this.ticketAttachmentsService.remove(id);
  }
}
