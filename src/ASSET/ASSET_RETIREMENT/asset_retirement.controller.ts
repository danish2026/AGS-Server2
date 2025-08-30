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
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Permissions } from "../../shared/decorator/permission.decorator";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { AssetRetirementService } from "./asset_retirement.service";
import { CreateAssetRetirementDto } from "./dto/asset_retirement_create.dto";
import { AssetRetirementPaginationDto } from "./dto/asset_retirement_pagination.dto";
import { UpdateAssetRetirementDto } from "./dto/asset_retirement_update.dto";

@Controller("asset-retirement")
@ApiTags("Asset Retirement")
@ApiBearerAuth()
export class AssetRetirementController {
  constructor(
    private readonly assetRetirementService: AssetRetirementService
  ) {}

  @Get()
  @Permissions("assetretirement:view")
  @ApiOperation({ summary: "Get paginated list of asset retirements" })
  @ApiResponse({
    status: 200,
    description: "Asset retirements retrieved successfully",
    type: PaginatedDataResponseDto,
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: AssetRetirementPaginationDto) {
    return this.assetRetirementService.findAll(paginationDto);
  }

  @Get(":id")
  @Permissions("assetretirement:view")
  @ApiOperation({ summary: "Get asset retirement by ID" })
  @ApiResponse({
    status: 200,
    description: "Return asset retirement by ID",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset retirement not found" })
  async findOne(@Param("id") id: string) {
    return this.assetRetirementService.findOne(id);
  }

  @Post()
  @Permissions("assetretirement:create")
  @ApiOperation({ summary: "Create new asset retirement" })
  @ApiBody({ type: CreateAssetRetirementDto })
  @ApiResponse({
    status: 201,
    description: "Asset retirement created successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createAssetRetirementDto: CreateAssetRetirementDto) {
    return this.assetRetirementService.create(createAssetRetirementDto);
  }

  @Put(":id")
  @Permissions("assetretirement:edit")
  @ApiOperation({ summary: "Update asset retirement" })
  @ApiBody({ type: UpdateAssetRetirementDto })
  @ApiResponse({
    status: 200,
    description: "Asset retirement updated successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset retirement not found" })
  async update(
    @Param("id") id: string,
    @Body() updateAssetRetirementDto: UpdateAssetRetirementDto
  ) {
    return this.assetRetirementService.update(id, updateAssetRetirementDto);
  }

  @Delete(":id")
  @Permissions("assetretirement:delete")
  @ApiOperation({ summary: "Delete asset retirement" })
  @ApiResponse({
    status: 200,
    description: "Asset retirement deleted successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset retirement not found" })
  async remove(@Param("id") id: string) {
    return this.assetRetirementService.remove(id);
  }
}
