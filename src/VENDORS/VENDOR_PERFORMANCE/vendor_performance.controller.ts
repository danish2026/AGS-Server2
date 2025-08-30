import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CreateVendorPerformanceDto } from "./dto/create-vendor-performance.dto";
import { QueryVendorPerformanceDto } from "./dto/query-vendor-performance.dto";
import { UpdateVendorPerformanceDto } from "./dto/update-vendor-performance.dto";
import { VendorPerformanceService } from "./vendor_performance.service";

@ApiTags("Vendor Performance")
@Controller("vendor-performance")
@ApiBearerAuth()
export class VendorPerformanceController {
  constructor(
    private readonly vendorPerformanceService: VendorPerformanceService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new vendor performance record" })
  create(@Body() dto: CreateVendorPerformanceDto) {
    return this.vendorPerformanceService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: "Get all vendor performance records" })
  findAll(@Query() query: QueryVendorPerformanceDto) {
    return this.vendorPerformanceService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get vendor performance by ID" })
  findOne(@Param("id") id: string) {
    return this.vendorPerformanceService.findOne(Number(id));
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update vendor performance by ID" })
  update(@Param("id") id: string, @Body() dto: UpdateVendorPerformanceDto) {
    return this.vendorPerformanceService.update(Number(id), dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete vendor performance by ID" })
  remove(@Param("id") id: string) {
    return this.vendorPerformanceService.remove(Number(id));
  }
}
