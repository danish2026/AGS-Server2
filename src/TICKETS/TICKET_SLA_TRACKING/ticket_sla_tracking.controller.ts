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
import { TicketSlaTrackingService } from "./ticket_sla_tracking.service";
import {
  CreateTicketSlaTrackingDto,
  UpdateTicketSlaTrackingDto,
  QueryTicketSlaTrackingDto,
} from "./dto/ticket_sla_tracking.dto";

@ApiTags("Ticket SLA Tracking")
@Controller("ticket-sla-tracking")
@ApiBearerAuth()
export class TicketSlaTrackingController {
  constructor(
    private readonly ticketSlaTrackingService: TicketSlaTrackingService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new ticket SLA tracking record" })
  async create(@Body() createDto: CreateTicketSlaTrackingDto) {
    return this.ticketSlaTrackingService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all ticket SLA tracking records" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryTicketSlaTrackingDto) {
    return this.ticketSlaTrackingService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get ticket SLA tracking by ID" })
  async findOne(@Param("id") id: string) {
    return this.ticketSlaTrackingService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update ticket SLA tracking" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateTicketSlaTrackingDto
  ) {
    return this.ticketSlaTrackingService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete ticket SLA tracking" })
  async remove(@Param("id") id: string) {
    return this.ticketSlaTrackingService.remove(id);
  }
}
