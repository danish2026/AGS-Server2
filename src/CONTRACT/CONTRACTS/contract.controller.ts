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
import { ContractService } from "./contract.service";
import {
  CreateContractDto,
  UpdateContractDto,
  QueryContractDto,
} from "./dto/contract.dto";

@ApiTags("Contracts")
@Controller("contracts")
@ApiBearerAuth()
export class ContractController {
  constructor(private readonly contractService: ContractService) {}

  @Post()
  @ApiOperation({ summary: "Create a new contract" })
  async create(@Body() createDto: CreateContractDto) {
    return this.contractService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all contracts with filtering and search" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryContractDto) {
    return this.contractService.findAll(query);
  }

  @Get("expired")
  @ApiOperation({ summary: "Get only expired contracts" })
  async findExpiredContracts() {
    return this.contractService.findExpiredContracts();
  }

  @Get(":id")
  @ApiOperation({ summary: "Get contract by ID" })
  async findOne(@Param("id") id: string) {
    return this.contractService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update contract" })
  async update(@Param("id") id: string, @Body() updateDto: UpdateContractDto) {
    return this.contractService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete contract" })
  async remove(@Param("id") id: string) {
    return this.contractService.remove(id);
  }
}
