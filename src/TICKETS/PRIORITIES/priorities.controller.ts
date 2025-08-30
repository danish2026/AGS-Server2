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
import { PrioritiesService } from "./priorities.service";
import {
  CreatePriorityDto,
  UpdatePriorityDto,
  QueryPriorityDto,
  PriorityTicketReportDto,
} from "./dto/priorities.dto";

@ApiTags("Ticket Priorities")
@Controller("priorities")
@ApiBearerAuth()
export class PrioritiesController {
  constructor(private readonly prioritiesService: PrioritiesService) {}

  @Post()
  @ApiOperation({ summary: "Create a new priority" })
  async create(@Body() createDto: CreatePriorityDto) {
    return this.prioritiesService.create(createDto);
  }

  @Get("all")
  @ApiOperation({ summary: "Get all priorities" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAllDatas() {
    return this.prioritiesService.findAllDatas();
  }

  @Get()
  @ApiOperation({ summary: "Get all priorities" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryPriorityDto) {
    return this.prioritiesService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get priority by ID" })
  async findOne(@Param("id") id: string) {
    return this.prioritiesService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update priority" })
  async update(@Param("id") id: string, @Body() updateDto: UpdatePriorityDto) {
    return this.prioritiesService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete priority" })
  async remove(@Param("id") id: string) {
    return this.prioritiesService.remove(id);
  }

  @Get("report/tickets")
  @ApiOperation({ summary: "Get priority-based ticket report" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getTicketReport(@Query() query: PriorityTicketReportDto) {
    return this.prioritiesService.getTicketReport(query);
  }
}
