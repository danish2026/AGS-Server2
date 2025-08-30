import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CreateVendorCategoryDto } from "./dto/create-vendor-category.dto";
import { QueryVendorCategoryDto } from "./dto/query-vendor-category.dto";
import { UpdateVendorCategoryDto } from "./dto/update-vendor-category.dto";
import { VendorCategoriesService } from "./vendor_categories.service";

@ApiTags("Vendor Categories")
@Controller("vendor-categories")
@ApiBearerAuth()
export class VendorCategoriesController {
  constructor(private readonly vendorCategoriesService: VendorCategoriesService) {}

  @Post()
  @ApiOperation({ summary: "Create a new vendor category" })
  create(@Body() createDto: CreateVendorCategoryDto) {
    return this.vendorCategoriesService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all vendor categories" })
  findAll(@Query() query: QueryVendorCategoryDto) {
    return this.vendorCategoriesService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get vendor category by ID" })
  findOne(@Param("id") id: string) {
    return this.vendorCategoriesService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update vendor category by ID" })
  update(@Param("id") id: string, @Body() updateDto: UpdateVendorCategoryDto) {
    return this.vendorCategoriesService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete vendor category by ID" })
  remove(@Param("id") id: string) {
    return this.vendorCategoriesService.remove(id);
  }
} 