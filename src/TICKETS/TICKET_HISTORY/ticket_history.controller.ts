import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  CreateTicketHistoryDto,
  QueryTicketHistoryDto,
  UpdateTicketHistoryDto,
} from "./dto/ticket_history.dto";
import { TicketHistoryService } from "./ticket_history.service";

@ApiTags("Ticket History")
@Controller("ticket-history")
@ApiBearerAuth()
export class TicketHistoryController {
  constructor(private readonly ticketHistoryService: TicketHistoryService) {}

  @Post()
  @ApiOperation({ summary: "Create a new ticket history record" })
  async create(@Body() createDto: CreateTicketHistoryDto) {
    return this.ticketHistoryService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all ticket history records" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryTicketHistoryDto) {
    return this.ticketHistoryService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get ticket history by ID" })
  async findOne(@Param("id") id: string) {
    return this.ticketHistoryService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update ticket history" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateTicketHistoryDto
  ) {
    return this.ticketHistoryService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete ticket history" })
  async remove(@Param("id") id: string) {
    return this.ticketHistoryService.remove(id);
  }
}
