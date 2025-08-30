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
  CreateTicketDto,
  QueryTicketDto,
  TicketAssignmentDto,
  TicketEscalationDto,
  TicketStatusTransitionDto,
  UpdateTicketDto,
  AnalyticsPaginationDto,
} from "./dto/tickets.dto";
import { TicketsService } from "./tickets.service";

@ApiTags("Tickets")
@Controller("tickets")
@ApiBearerAuth()
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({ summary: "Create a new ticket" })
  async create(@Body() createDto: CreateTicketDto) {
    return this.ticketsService.create(createDto);
  }

  @Post("bulk")
  @ApiOperation({ summary: "Bulk create tickets" })
  async bulkCreate(@Body() tickets: any[]) {
    return this.ticketsService.bulkCreate(tickets);
  }

  @Get("all")
  @ApiOperation({
    summary: "Get all tickets (no filtering or search)",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAllDatas() {
    return this.ticketsService.findAllDatas();
  }

  @Get()
  @ApiOperation({
    summary: "Get all tickets with advanced filtering and search",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryTicketDto) {
    return this.ticketsService.findAll(query);
  }

  @Get("assigned-to-me/by-priority")
  @ApiOperation({
    summary: "Get tickets assigned to me filtered by priority level",
    description:
      "Returns paginated tickets assigned to the current employee, optionally filtered by search and ordered by priority level",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAssignedTicketsByPriority(@Query() query: QueryTicketDto) {
    return this.ticketsService.findMobile(query);
  }

  @Get("mobile")
  @ApiOperation({
    summary: "Get all tickets with advanced filtering and search",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAllInMobile() {
    return this.ticketsService.findAllInMobile();
  }

  @Get("analytics/status-counts")
  @ApiOperation({
    summary:
      "Get ticket status counts (total, pending, in_progress, overdue, completed)",
  })
  async getTicketStatusCounts() {
    return this.ticketsService.getTicketStatusCounts();
  }

  @Get("analytics/count-by-category-priority")
  @ApiOperation({
    summary: "Get ticket count grouped by category and priority",
  })
  async getTicketCountByCategoryAndPriority() {
    return this.ticketsService.getTicketCountByCategoryAndPriority();
  }

  @Get("analytics/details-by-category-priority")
  @ApiOperation({
    summary:
      "Get ticket details grouped by category and priority with pagination",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getTicketDetailsByCategoryAndPriority(
    @Query() query: AnalyticsPaginationDto
  ) {
    return this.ticketsService.getTicketDetailsByCategoryAndPriority(query);
  }

  @Get(":id")
  @ApiOperation({
    summary:
      "Get ticket by ID with full details including history, SLA tracking, and watchers",
  })
  async findOne(@Param("id") id: string) {
    return this.ticketsService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update ticket" })
  async update(@Param("id") id: string, @Body() updateDto: UpdateTicketDto) {
    return this.ticketsService.update(id, updateDto);
  }

  @Delete("bulk-remove")
  @ApiOperation({
    summary: "Bulk delete tickets (hard delete)",
  })
  async bulkRemove(@Body() ids: string[]) {
    return this.ticketsService.bulkRemove(ids);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete ticket (soft delete - marks as closed)" })
  async remove(@Param("id") id: string) {
    return this.ticketsService.remove(id);
  }

  @Post(":id/transition-status")
  @ApiOperation({
    summary: "Transition ticket status with validation and history tracking",
  })
  async transitionStatus(
    @Param("id") id: string,
    @Body() transitionDto: TicketStatusTransitionDto
  ) {
    return this.ticketsService.transitionStatus(id, transitionDto);
  }

  @Post(":id/assign")
  @ApiOperation({
    summary:
      "Assign ticket to a user with automatic status update and notifications",
  })
  async assignTicket(
    @Param("id") id: string,
    @Body() assignmentDto: TicketAssignmentDto
  ) {
    return this.ticketsService.assignTicket(id, assignmentDto);
  }

  @Post(":id/escalate")
  @ApiOperation({ summary: "Escalate ticket based on escalation rules" })
  async escalateTicket(
    @Param("id") id: string,
    @Body() escalationDto: TicketEscalationDto
  ) {
    return this.ticketsService.escalateTicket(id, escalationDto);
  }

  // Additional utility endpoints
  @Get(":id/history")
  @ApiOperation({ summary: "Get ticket history" })
  async getTicketHistory(@Param("id") id: string) {
    const ticket = await this.ticketsService.findOne(id);
    return ticket;
  }

  @Get(":id/sla-tracking")
  @ApiOperation({ summary: "Get ticket SLA tracking information" })
  async getTicketSlaTracking(@Param("id") id: string) {
    const ticket = await this.ticketsService.findOne(id);
    return ticket;
  }

  @Get(":id/watchers")
  @ApiOperation({ summary: "Get ticket watchers" })
  async getTicketWatchers(@Param("id") id: string) {
    const ticket = await this.ticketsService.findOne(id);
    return ticket;
  }
}
