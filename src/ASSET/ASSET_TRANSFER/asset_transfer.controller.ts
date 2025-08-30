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
import { AssetTransferService } from "./asset_transfer.service";
import { CreateAssetTransferDto } from "./dto/asset_transfer_create.dto";
import { AssetTransferPaginationDto } from "./dto/asset_transfer_pagination.dto";
import { UpdateAssetTransferDto } from "./dto/asset_transfer_update.dto";

@Controller("asset-transfers")
@ApiTags("Asset Transfers")
@ApiBearerAuth()
export class AssetTransferController {
  constructor(private readonly assetTransferService: AssetTransferService) {}

  @Get()
  @Permissions("assettransfer:view")
  @ApiOperation({ summary: "Get paginated list of asset transfer" })
  @ApiResponse({
    status: 200,
    description: "Asset transfer retrieved successfully",
    type: PaginatedDataResponseDto,
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: AssetTransferPaginationDto) {
    return this.assetTransferService.findAll(paginationDto);
  }

  @Get(":id")
  @Permissions("assettransfer:view")
  @ApiOperation({ summary: "Get asset transfer by ID" })
  @ApiResponse({
    status: 200,
    description: "Return asset transfer by ID",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset transfer not found" })
  async findOne(@Param("id") id: string) {
    return this.assetTransferService.findOne(id);
  }

  @Post()
  @Permissions("assettransfer:create")
  @ApiOperation({ summary: "Create new asset transfer" })
  @ApiBody({ type: CreateAssetTransferDto })
  @ApiResponse({
    status: 201,
    description: "Asset transfer created successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createAssetTransferDto: CreateAssetTransferDto) {
    return this.assetTransferService.create(createAssetTransferDto);
  }

  @Put(":id")
  @Permissions("assettransfer:edit")
  @ApiOperation({ summary: "Update asset transfer" })
  @ApiBody({ type: UpdateAssetTransferDto })
  @ApiResponse({
    status: 200,
    description: "Asset transfer updated successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset transfer not found" })
  async update(
    @Param("id") id: string,
    @Body() updateAssetTransferDto: UpdateAssetTransferDto
  ) {
    return this.assetTransferService.update(id, updateAssetTransferDto);
  }

  @Delete(":id")
  @Permissions("assettransfer:delete")
  @ApiOperation({ summary: "Delete asset transfer" })
  @ApiResponse({
    status: 200,
    description: "Asset transfer deleted successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset transfer not found" })
  async remove(@Param("id") id: string) {
    return this.assetTransferService.remove(id);
  }

  @Get("asset/:assetId")
  @Permissions("assettransfer:view")
  @ApiOperation({ summary: "Get transfers by asset ID" })
  @ApiResponse({
    status: 200,
    description: "Return transfers by asset ID",
    type: DataResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "No transfers found for this asset",
  })
  async getByAssetId(@Param("assetId") assetId: string) {
    return this.assetTransferService.getTransfersByAssetId(assetId);
  }
}
