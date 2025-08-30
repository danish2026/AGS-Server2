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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { AssetCategoriesService } from "./asset_categories.service";
import { CreateAssetCategoryDto } from "./dto/asset_categories_create.dto";
import { AssetCategoriesPaginationDto } from "./dto/asset_categories_pagination.dto";
import { UpdateAssetCategoryDto } from "./dto/asset_categories_update.dto";

@Controller("asset-categories")
@ApiTags("Asset Categories")
@ApiBearerAuth()
export class AssetCategoriesController {
  constructor(
    private readonly assetCategoriesService: AssetCategoriesService
  ) {}

  @Get()
  @ApiOperation({ summary: "Get paginated list of asset categories" })
  @ApiResponse({
    status: 200,
    description: "Asset categories retrieved successfully",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: AssetCategoriesPaginationDto) {
    return this.assetCategoriesService.findAll(paginationDto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get asset category by ID" })
  @ApiResponse({ status: 200, description: "Return asset category by ID" })
  @ApiResponse({ status: 404, description: "Asset category not found" })
  async findOne(@Param("id") id: string) {
    return this.assetCategoriesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: "Create new asset category" })
  @ApiResponse({
    status: 201,
    description: "Asset category created successfully",
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createDto: CreateAssetCategoryDto) {
    return this.assetCategoriesService.create(createDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update asset category" })
  @ApiResponse({
    status: 200,
    description: "Asset category updated successfully",
  })
  @ApiResponse({ status: 404, description: "Asset category not found" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateAssetCategoryDto
  ) {
    return this.assetCategoriesService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete asset category" })
  @ApiResponse({
    status: 200,
    description: "Asset category deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Asset category not found" })
  async remove(@Param("id") id: string) {
    return this.assetCategoriesService.remove(id);
  }
}
