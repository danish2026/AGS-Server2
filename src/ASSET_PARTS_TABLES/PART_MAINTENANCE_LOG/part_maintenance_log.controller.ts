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
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { PartMaintenanceLogService } from "./part_maintenance_log.service";
import { PartMaintenanceLogPaginationDto } from "./dto/part_maintenance_log_pagination.dto";
import { CreatePartMaintenanceLogDto } from "./dto/part_maintenance_log_create.dto";
import { UpdatePartMaintenanceLogDto } from "./dto/part_maintenance_log_update.dto";

@Controller("part-maintenance-log")
@ApiTags("Part Maintenance Log")
@ApiBearerAuth()
export class PartMaintenanceLogController {
  constructor(private readonly partMaintenanceLogService: PartMaintenanceLogService) {}

  @Get()
  @ApiOperation({ summary: "Get paginated list of part maintenance logs" })
  @ApiResponse({ status: 200, description: "Part maintenance logs retrieved successfully" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: PartMaintenanceLogPaginationDto) {
    return this.partMaintenanceLogService.findAll(paginationDto);
  }

  @Get("part/:partId")
  @ApiOperation({ summary: "Get paginated list of part maintenance logs by part ID" })
  @ApiResponse({ status: 200, description: "Part maintenance logs retrieved successfully" })
  @ApiResponse({ status: 404, description: "Part not found" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findByPartId(
    @Param("partId") partId: string,
    @Query() paginationDto: PartMaintenanceLogPaginationDto
  ) {
    return this.partMaintenanceLogService.findByPartId(partId, paginationDto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get part maintenance log by ID" })
  @ApiResponse({ status: 200, description: "Return part maintenance log by ID" })
  @ApiResponse({ status: 404, description: "Part maintenance log not found" })
  async findOne(@Param("id") id: string) {
    return this.partMaintenanceLogService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: "Create new part maintenance log" })
  @ApiResponse({ status: 201, description: "Part maintenance log created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createDto: CreatePartMaintenanceLogDto) {
    return this.partMaintenanceLogService.create(createDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update part maintenance log" })
  @ApiResponse({ status: 200, description: "Part maintenance log updated successfully" })
  @ApiResponse({ status: 404, description: "Part maintenance log not found" })
  async update(@Param("id") id: string, @Body() updateDto: UpdatePartMaintenanceLogDto) {
    return this.partMaintenanceLogService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete part maintenance log" })
  @ApiResponse({ status: 200, description: "Part maintenance log deleted successfully" })
  @ApiResponse({ status: 404, description: "Part maintenance log not found" })
  async remove(@Param("id") id: string) {
    return this.partMaintenanceLogService.remove(id);
  }
} 