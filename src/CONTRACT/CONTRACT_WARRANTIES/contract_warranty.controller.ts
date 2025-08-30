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
import { ContractWarrantyService } from "./contract_warranty.service";
import {
  CreateContractWarrantyDto,
  UpdateContractWarrantyDto,
  QueryContractWarrantyDto,
} from "./dto/contract_warranty.dto";

@ApiTags("Contract Warranties")
@Controller("contract-warranties")
@ApiBearerAuth()
export class ContractWarrantyController {
  constructor(
    private readonly contractWarrantyService: ContractWarrantyService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new contract warranty" })
  async create(@Body() createDto: CreateContractWarrantyDto) {
    return this.contractWarrantyService.create(createDto);
  }

  @Get()
  @ApiOperation({
    summary: "Get all contract warranties with filtering and search",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryContractWarrantyDto) {
    return this.contractWarrantyService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get contract warranty by ID" })
  async findOne(@Param("id") id: string) {
    return this.contractWarrantyService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update contract warranty" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateContractWarrantyDto
  ) {
    return this.contractWarrantyService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete contract warranty" })
  async remove(@Param("id") id: string) {
    return this.contractWarrantyService.remove(id);
  }
}
