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
import { TicketCommentsService } from "./ticket_comments.service";
import {
  CreateTicketCommentDto,
  QueryTicketCommentDto,
} from "./dto/ticket_comments.dto";

@ApiTags("Ticket Comments")
@Controller("ticket-comments")
@ApiBearerAuth()
export class TicketCommentsController {
  constructor(private readonly ticketCommentsService: TicketCommentsService) {}

  @Post()
  @ApiOperation({ summary: "Create a new ticket comment or reply" })
  async create(@Body() createDto: CreateTicketCommentDto) {
    return this.ticketCommentsService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all ticket comments" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryTicketCommentDto) {
    return this.ticketCommentsService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get ticket comment by ID" })
  async findOne(@Param("id") id: string) {
    return this.ticketCommentsService.findOne(id);
  }

  @Get(":id/replies")
  @ApiOperation({ summary: "Get all replies for a specific comment" })
  async findReplies(@Param("id") id: string) {
    return this.ticketCommentsService.findReplies(id);
  }

  @Get("ticket/:ticketId/threaded")
  @ApiOperation({ summary: "Get all threaded comments for a ticket" })
  async findThreadedComments(@Param("ticketId") ticketId: string) {
    return this.ticketCommentsService.findThreadedComments(ticketId);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete ticket comment" })
  async remove(@Param("id") id: string) {
    return this.ticketCommentsService.remove(id);
  }
}
