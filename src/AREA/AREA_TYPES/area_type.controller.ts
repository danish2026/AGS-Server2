import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
import { AreaTypeService } from "./area_type.service";
import {
  CreateAreaTypeDto,
  QueryAreaTypeDto,
  UpdateAreaTypeDto,
} from "./dto/area-type.dto";

@ApiTags("Area Type")
@Controller("area-types")
@ApiBearerAuth()
export class AreaTypeController {
  constructor(private readonly areaTypeService: AreaTypeService) {}

  @Post()
  @Permissions("areatype:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new area type" })
  @ApiResponse({ status: 201, description: "Area type created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 409, description: "Area type already exists" })
  async create(@Body() createDto: CreateAreaTypeDto): Promise<DataResponseDto> {
    return await this.areaTypeService.create(createDto);
  }

  @Get()
  @Permissions("areatype:view")
  @ApiOperation({ summary: "Get all area types with pagination and filters" })
  @ApiResponse({
    status: 200,
    description: "Return all area types with pagination metadata",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Area types not found" })
  async findAll(@Query() query: QueryAreaTypeDto) {
    return await this.areaTypeService.findAll(query);
  }

  @Get(":id")
  @Permissions("areatype:view")
  @ApiOperation({ summary: "Get area type by id" })
  @ApiParam({ name: "id", type: "string" })
  @ApiResponse({ status: 200, description: "Return area type by id" })
  @ApiResponse({ status: 404, description: "Area type not found" })
  async findOne(@Param("id") id: string): Promise<DataResponseDto> {
    return await this.areaTypeService.findOne(id);
  }

  @Patch(":id")
  @Permissions("areatype:edit")
  @ApiOperation({ summary: "Update area type" })
  @ApiParam({ name: "id", type: "string" })
  @ApiResponse({ status: 200, description: "Area type updated successfully" })
  @ApiResponse({ status: 404, description: "Area type not found" })
  @ApiResponse({ status: 409, description: "Area type name already exists" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateAreaTypeDto
  ): Promise<DataResponseDto> {
    return await this.areaTypeService.update(id, updateDto);
  }

  @Delete(":id")
  @Permissions("areatype:delete")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete area type" })
  @ApiParam({ name: "id", type: "string" })
  @ApiResponse({ status: 204, description: "Area type deleted successfully" })
  @ApiResponse({ status: 404, description: "Area type not found" })
  async remove(@Param("id") id: string): Promise<DataResponseDto> {
    return await this.areaTypeService.remove(id);
  }
}
