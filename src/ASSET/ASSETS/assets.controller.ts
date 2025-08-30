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
import { AssetsService } from "./assets.service";
import { AssetPaginationDto } from "./dto/asset_pagination.dto";
import { CreateAssetDto } from "./dto/assets_create.dto";
import { UpdateAssetDto } from "./dto/assets_update.dto";

@Controller("assets")
@ApiTags("Assets")
@ApiBearerAuth()
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get("all")
  @ApiOperation({ summary: "Get all assets" })
  @ApiResponse({
    status: 200,
    description: "Assets list retrieved successfully.",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAllDatas() {
    return this.assetsService.findAllDatas();
  }

  @Get()
  @ApiOperation({ summary: "Get paginated list of assets" })
  @ApiResponse({ status: 200, description: "Assets retrieved successfully" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: AssetPaginationDto) {
    return this.assetsService.findAll(paginationDto);
  }

  @Get("scan/:id")
  @ApiOperation({ summary: "Get asset by ID" })
  @ApiResponse({ status: 200, description: "Return asset by ID" })
  @ApiResponse({ status: 404, description: "Asset not found" })
  async scanData(@Param("id") id: string) {
    return this.assetsService.scanData(id);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get asset by ID" })
  @ApiResponse({ status: 200, description: "Return asset by ID" })
  @ApiResponse({ status: 404, description: "Asset not found" })
  async findOne(@Param("id") id: string) {
    return this.assetsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: "Create new asset" })
  @ApiResponse({ status: 201, description: "Asset created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetsService.create(createAssetDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update asset" })
  @ApiResponse({ status: 200, description: "Asset updated successfully" })
  @ApiResponse({ status: 404, description: "Asset not found" })
  async update(
    @Param("id") id: string,
    @Body() updateAssetDto: UpdateAssetDto
  ) {
    return this.assetsService.update(id, updateAssetDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete asset" })
  @ApiResponse({ status: 200, description: "Asset deleted successfully" })
  @ApiResponse({ status: 404, description: "Asset not found" })
  async remove(@Param("id") id: string) {
    return this.assetsService.remove(id);
  }
}
