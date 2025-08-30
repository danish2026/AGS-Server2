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
import { TicketWatchersService } from "./ticket_watchers.service";
import {
  CreateTicketWatcherDto,
  UpdateTicketWatcherDto,
  QueryTicketWatcherDto,
} from "./dto/ticket_watchers.dto";

@ApiTags("Ticket Watchers")
@Controller("ticket-watchers")
@ApiBearerAuth()
export class TicketWatchersController {
  constructor(private readonly ticketWatchersService: TicketWatchersService) {}

  @Post()
  @ApiOperation({ summary: "Create a new ticket watcher" })
  async create(@Body() createDto: CreateTicketWatcherDto) {
    return this.ticketWatchersService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all ticket watchers" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryTicketWatcherDto) {
    return this.ticketWatchersService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get ticket watcher by ID" })
  async findOne(@Param("id") id: string) {
    return this.ticketWatchersService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update ticket watcher" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateTicketWatcherDto
  ) {
    return this.ticketWatchersService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete ticket watcher" })
  async remove(@Param("id") id: string) {
    return this.ticketWatchersService.remove(id);
  }
}
