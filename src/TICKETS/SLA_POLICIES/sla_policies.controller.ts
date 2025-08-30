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
import { SlaPoliciesService } from "./sla_policies.service";
import {
  CreateSlaPolicyDto,
  UpdateSlaPolicyDto,
  QuerySlaPolicyDto,
} from "./dto/sla_policies.dto";

@ApiTags("Ticket SLA Policies")
@Controller("sla-policies")
@ApiBearerAuth()
export class SlaPoliciesController {
  constructor(private readonly slaPoliciesService: SlaPoliciesService) {}

  @Post()
  @ApiOperation({ summary: "Create a new SLA policy" })
  async create(@Body() createDto: CreateSlaPolicyDto) {
    return this.slaPoliciesService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all SLA policies" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QuerySlaPolicyDto) {
    return this.slaPoliciesService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get SLA policy by ID" })
  async findOne(@Param("id") id: string) {
    return this.slaPoliciesService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update SLA policy" })
  async update(@Param("id") id: string, @Body() updateDto: UpdateSlaPolicyDto) {
    return this.slaPoliciesService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete SLA policy" })
  async remove(@Param("id") id: string) {
    return this.slaPoliciesService.remove(id);
  }
}
