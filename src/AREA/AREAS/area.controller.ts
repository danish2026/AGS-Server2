import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Permissions } from "../../shared/decorator/permission.decorator";
import { DataResponseDto } from "../../shared/dto/data-response-dto";
import { AreaService } from "./area.service";
import { AreaQueryDto, CreateAreaDto, UpdateAreaDto } from "./dto/areas.dto";

@ApiTags("Area")
@Controller("area")
@ApiBearerAuth()
export class AreaController {
  constructor(private readonly areaService: AreaService) {}

  @Post()
  @Permissions("areas:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new area" })
  @ApiResponse({ status: 201, description: "area created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 409, description: "area already exists" })
  async create(@Body() createDto: CreateAreaDto): Promise<DataResponseDto> {
    return await this.areaService.create(createDto);
  }

  @Get()
  @Permissions("areas:view")
  @ApiOperation({
    summary: "Get all areas",
    description:
      "Retrieve a paginated list of areas with search, filter, and sorting capabilities.",
  })
  @ApiResponse({
    status: 200,
    description: "Returns a paginated list of areas with metadata",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 400, description: "Invalid query parameters" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async findAll(@Query() query: AreaQueryDto) {
    return await this.areaService.findAll(query);
  }

  @Get("/allocate")
  @Permissions("areas:view")
  @ApiOperation({
    summary: "Get areas by room allocation status",
    description:
      "Retrieve a paginated list of areas filtered by room allocation status. Pass ?roomAllocate=true for allocated areas, ?roomAllocate=false for not allocated areas.",
  })
  @ApiResponse({
    status: 200,
    description: "Returns a paginated list of areas with metadata",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 400, description: "Invalid query parameters" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async getAreasByAllocation(
    @Query('roomAllocate', new ParseBoolPipe({ optional: true })) roomAllocate: boolean,
    @Query() query: AreaQueryDto
  ) {
    if (roomAllocate !== undefined) {
      return await this.areaService.getAreasByRoomAllocation(roomAllocate, query);
    }
    return await this.areaService.findAll(query);
  }

  @Get("/tree")
  @Permissions("areas:view")
  @ApiOperation({
    summary: "Get area tree",
    description: "Retrieve all areas in a hierarchical tree structure",
  })
  @ApiResponse({
    status: 200,
    description: "Returns the area tree",
    type: DataResponseDto,
  })
  async getAreaTree() {
    return await this.areaService.getAreaTree();
  }

  @Get(":id")
  @Permissions("areas:view")
  @ApiOperation({ summary: "Get area by id" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "Return area by id" })
  @ApiResponse({ status: 404, description: "area not found" })
  async findOne(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<DataResponseDto> {
    return await this.areaService.findOne(id);
  }

  @Patch(":id")
  @Permissions("areas:edit")
  @ApiOperation({ 
    summary: "Update area",
    description: "Update area details. Note: If area_image is not provided in the payload, it will be set to null (removing the image)."
  })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "area updated successfully" })
  @ApiResponse({ status: 404, description: "area not found" })
  @ApiResponse({ status: 409, description: "area name/code already exists" })
  async update(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string,
    @Body() updateDto: UpdateAreaDto
  ): Promise<DataResponseDto> {
    return await this.areaService.update(id, updateDto);
  }

  @Delete(":id")
  @Permissions("areas:delete")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete area" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 204, description: "area deleted successfully" })
  @ApiResponse({ status: 404, description: "area not found" })
  async remove(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<DataResponseDto> {
    return await this.areaService.remove(id);
  }
}
