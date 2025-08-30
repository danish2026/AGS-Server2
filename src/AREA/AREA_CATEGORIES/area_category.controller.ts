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
  UsePipes,
  ValidationPipe,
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
import { QueryTicketDto } from "../../TICKETS/TICKET/dto/tickets.dto";
import { AreaCategoryService } from "./area_category.service";
import {
  CreateAreaCategoryDto,
  UpdateAreaCategoryDto,
} from "./dto/area-categories.dto";

@ApiTags("Area Category")
@Controller("area-categories")
@ApiBearerAuth()
export class AreaCategoryController {
  constructor(private readonly areaCategoryService: AreaCategoryService) {}

  @Post()
  @Permissions("areacategories:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new area category" })
  @ApiResponse({
    status: 201,
    description: "Area category created successfully",
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 409, description: "Area category already exists" })
  async create(
    @Body() createDto: CreateAreaCategoryDto
  ): Promise<DataResponseDto> {
    return await this.areaCategoryService.create(createDto);
  }

  @Get()
  @ApiOperation({
    summary: "Get all tickets with advanced filtering and search",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryTicketDto) {
    return this.areaCategoryService.findAll(query);
  }

  @Get(":id")
  @Permissions("areacategories:view")
  @ApiOperation({ summary: "Get area category by id" })
  @ApiParam({ name: "id", type: "string" })
  @ApiResponse({ status: 200, description: "Return area category by id" })
  @ApiResponse({ status: 404, description: "Area category not found" })
  async findOne(@Param("id") id: string): Promise<DataResponseDto> {
    return await this.areaCategoryService.findOne(id);
  }

  @Patch(":id")
  @Permissions("areacategories:edit")
  @ApiOperation({ summary: "Update area category" })
  @ApiParam({ name: "id", type: "string" })
  @ApiResponse({
    status: 200,
    description: "Area category updated successfully",
  })
  @ApiResponse({ status: 404, description: "Area category not found" })
  @ApiResponse({
    status: 409,
    description: "Area category name already exists",
  })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateAreaCategoryDto
  ): Promise<DataResponseDto> {
    return await this.areaCategoryService.update(id, updateDto);
  }

  @Delete(":id")
  @Permissions("areacategories:delete")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete area category" })
  @ApiParam({ name: "id", type: "string" })
  @ApiResponse({
    status: 204,
    description: "Area category deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Area category not found" })
  async remove(@Param("id") id: string): Promise<DataResponseDto> {
    return await this.areaCategoryService.remove(id);
  }
}
