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
import { EscalationRulesService } from "./escalation_rules.service";
import {
  CreateEscalationRuleDto,
  UpdateEscalationRuleDto,
  QueryEscalationRuleDto,
} from "./dto/escalation_rules.dto";

@ApiTags("Ticket Escalation Rules")
@Controller("escalation-rules")
@ApiBearerAuth()
export class EscalationRulesController {
  constructor(
    private readonly escalationRulesService: EscalationRulesService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new escalation rule" })
  async create(@Body() createDto: CreateEscalationRuleDto) {
    return this.escalationRulesService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all escalation rules" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryEscalationRuleDto) {
    return this.escalationRulesService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get escalation rule by ID" })
  async findOne(@Param("id") id: string) {
    return this.escalationRulesService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update escalation rule" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateEscalationRuleDto
  ) {
    return this.escalationRulesService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete escalation rule" })
  async remove(@Param("id") id: string) {
    return this.escalationRulesService.remove(id);
  }
}
