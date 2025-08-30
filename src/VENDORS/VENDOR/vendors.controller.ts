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
import { CreateVendorDto } from "./dto/create-vendor.dto";
import { QueryVendorDto } from "./dto/query-vendor.dto";
import { UpdateVendorDto } from "./dto/update-vendor.dto";
import { VendorsService } from "./vendors.service";

@ApiTags("Vendors")
@Controller("vendors")
@ApiBearerAuth()
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Post()
  @ApiOperation({ summary: "Create a new vendor" })
  create(@Body() createVendorDto: CreateVendorDto) {
    return this.vendorsService.create(createVendorDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all vendors" })
  findAll(@Query() query: QueryVendorDto) {
    return this.vendorsService.findAll(query);
  }

  @Get("check")
  @ApiOperation({ summary: "Check if vendors exist in database" })
  checkVendors() {
    return this.vendorsService.checkVendorsExist();
  }

  @Get(":id")
  @ApiOperation({ summary: "Get vendor by ID" })
  findOne(@Param("id") id: string) {
    return this.vendorsService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update vendor by ID" })
  update(@Param("id") id: string, @Body() updateVendorDto: UpdateVendorDto) {
    return this.vendorsService.update(id, updateVendorDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete vendor by ID" })
  remove(@Param("id") id: string) {
    return this.vendorsService.remove(id);
  }
}
