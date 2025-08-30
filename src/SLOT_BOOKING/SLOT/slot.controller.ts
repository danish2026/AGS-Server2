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

import { UpdateSlotDto } from "./dto/update-slot.dto";
import { SlotService } from "./slot.service";

@ApiTags("Slot")
@Controller("slot")
@ApiBearerAuth()
export class SlotController {
  constructor(private readonly slotService: SlotService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: "Create slot(s)", 
    description: "Create a single slot or multiple slots. Send a single slot object for one slot, or an object with 'slots' array for multiple slots."
  })
  @ApiResponse({ status: 201, description: "Slot(s) created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 409, description: "Some slots already exist" })
  async create(@Body() createSlotDto: any) {
    return await this.slotService.create(createSlotDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all slots" })
  @ApiResponse({ status: 200, description: "Returns all slots" })
  async findAll(@Query("date") date?: string, @Query("type") type?: string, @Query("student_id") student_id?: string, @Query("time") time?: string) {
    return await this.slotService.findAll({ date, type, student_id, time });
  }
  @Get("all")
  @ApiOperation({ summary: "Get all slots" })
  @ApiResponse({ status: 200, description: "Returns all slots" })
  async findAllSlots(@Query("date") date?: string) {
    return await this.slotService.findAllSlots({ date });
  }

  @Get(":id")
  @ApiOperation({ summary: "Get slot by id" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "Return slot by id" })
  @ApiResponse({ status: 404, description: "Slot not found" })
  async findOne(@Param("id") id: string) {
    return await this.slotService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update slot" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 200, description: "Slot updated successfully" })
  @ApiResponse({ status: 404, description: "Slot not found" })
  async update(@Param("id") id: string, @Body() updateSlotDto: UpdateSlotDto) {
    return await this.slotService.update(id, updateSlotDto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete slot" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiResponse({ status: 204, description: "Slot deleted successfully" })
  @ApiResponse({ status: 404, description: "Slot not found" })
  async remove(@Param("id") id: string) {
    return await this.slotService.remove(id);
  }
}
