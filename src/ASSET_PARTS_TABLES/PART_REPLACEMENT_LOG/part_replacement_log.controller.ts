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
import { PartReplacementLogService } from "./part_replacement_log.service";
import { PartReplacementLogPaginationDto } from "./dto/part_replacement_log_pagination.dto";
import { CreatePartReplacementLogDto } from "./dto/part_replacement_log_create.dto";
import { UpdatePartReplacementLogDto } from "./dto/part_replacement_log_update.dto";

@Controller("part-replacement-log")
@ApiTags("Part Replacement Log")
@ApiBearerAuth()
export class PartReplacementLogController {
  constructor(private readonly partReplacementLogService: PartReplacementLogService) {}

  @Get()
  @ApiOperation({ summary: "Get paginated list of part replacement logs" })
  @ApiResponse({ status: 200, description: "Part replacement logs retrieved successfully" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: PartReplacementLogPaginationDto) {
    return this.partReplacementLogService.findAll(paginationDto);
  }

  @Get("part/:partId")
  @ApiOperation({ summary: "Get paginated list of part replacement logs by part ID" })
  @ApiResponse({ status: 200, description: "Part replacement logs retrieved successfully" })
  @ApiResponse({ status: 404, description: "Part not found" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findByPartId(
    @Param("partId") partId: string,
    @Query() paginationDto: PartReplacementLogPaginationDto
  ) {
    return this.partReplacementLogService.findByPartId(partId, paginationDto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get part replacement log by ID" })
  @ApiResponse({ status: 200, description: "Return part replacement log by ID" })
  @ApiResponse({ status: 404, description: "Part replacement log not found" })
  async findOne(@Param("id") id: string) {
    return this.partReplacementLogService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: "Create new part replacement log" })
  @ApiResponse({ status: 201, description: "Part replacement log created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createDto: CreatePartReplacementLogDto) {
    return this.partReplacementLogService.create(createDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update part replacement log" })
  @ApiResponse({ status: 200, description: "Part replacement log updated successfully" })
  @ApiResponse({ status: 404, description: "Part replacement log not found" })
  async update(@Param("id") id: string, @Body() updateDto: UpdatePartReplacementLogDto) {
    return this.partReplacementLogService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete part replacement log" })
  @ApiResponse({ status: 200, description: "Part replacement log deleted successfully" })
  @ApiResponse({ status: 404, description: "Part replacement log not found" })
  async remove(@Param("id") id: string) {
    return this.partReplacementLogService.remove(id);
  }
} 