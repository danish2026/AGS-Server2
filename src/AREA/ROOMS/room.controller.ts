import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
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
import { RoomQueryDto, CreateRoomDto, UpdateRoomDto } from "./dto/rooms.dto";
import { RoomService } from "./room.service";

@ApiTags("Room")
@Controller("room")
@ApiBearerAuth()
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  // @Permissions("rooms:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new room" })
  @ApiResponse({ status: 201, description: "room created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 409, description: "room already exists" })
  async create(@Body() createDto: CreateRoomDto): Promise<DataResponseDto> {
    return await this.roomService.create(createDto);
  }

  @Get()
  // @Permissions("rooms:view")
  @ApiOperation({
    summary: "Get all rooms",
    description:
      "Retrieve a paginated list of rooms with search, filter, and sorting capabilities",
  })
  @ApiResponse({
    status: 200,
    description: "Returns a paginated list of rooms with metadata",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 400, description: "Invalid query parameters" })
  @ApiResponse({ status: 500, description: "Internal server error" })
  async findAll(@Query() query: RoomQueryDto) {
    return await this.roomService.findAll(query);
  }

  @Get(":id")
  // @Permissions("rooms:view")
  @ApiOperation({ summary: "Get room by id" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "Return room by id" })
  @ApiResponse({ status: 404, description: "room not found" })
  async findOne(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<DataResponseDto> {
    return await this.roomService.findOne(id);
  }

  @Patch(":id")
  // @Permissions("rooms:edit")
  @ApiOperation({ summary: "Update room" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "room updated successfully" })
  @ApiResponse({ status: 404, description: "room not found" })
  @ApiResponse({ status: 409, description: "room name already exists" })
  async update(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string,
    @Body() updateDto: UpdateRoomDto
  ): Promise<DataResponseDto> {
    return await this.roomService.update(id, updateDto);
  }

  @Delete(":id")
  // @Permissions("rooms:delete")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete room" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 204, description: "room deleted successfully" })
  @ApiResponse({ status: 404, description: "room not found" })
  async remove(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<DataResponseDto> {
    return await this.roomService.remove(id);
  }
}
