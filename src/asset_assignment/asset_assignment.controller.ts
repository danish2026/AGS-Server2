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
import { Permissions } from "../shared/decorator/permission.decorator";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../shared/dto/data-response-dto";
import { AssetAssignmentService } from "./asset_assignment.service";
import { CreateAssetAssignmentDto } from "./dto/asset_assignment_create.dto";
import { AssetAssignmentPaginationDto } from "./dto/asset_assignment_pagination.dto";
import { UpdateAssetAssignmentDto } from "./dto/asset_assignment_update.dto";

@Controller("asset-assignment")
@ApiTags("Asset Assignment")
@ApiBearerAuth()
export class AssetAssignmentController {
  constructor(
    private readonly assetAssignmentService: AssetAssignmentService
  ) {}

  @Get()
  @Permissions("assetassignment:view")
  @ApiOperation({ summary: "Get paginated list of asset assignments" })
  @ApiResponse({
    status: 200,
    description: "Asset assignments retrieved successfully",
    type: PaginatedDataResponseDto,
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: AssetAssignmentPaginationDto) {
    return this.assetAssignmentService.findAll(paginationDto);
  }

  @Get(":id")
  @Permissions("assetassignment:view")
  @ApiOperation({ summary: "Get asset assignment by ID" })
  @ApiResponse({
    status: 200,
    description: "Return asset assignment by ID",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset assignment not found" })
  async findOne(@Param("id") id: string) {
    return this.assetAssignmentService.findOne(id);
  }

  @Post()
  @Permissions("assetassignment:create")
  @ApiOperation({ summary: "Create new asset assignment" })
  @ApiBody({ type: CreateAssetAssignmentDto })
  @ApiResponse({
    status: 201,
    description: "Asset assignment created successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createAssetAssignmentDto: CreateAssetAssignmentDto) {
    return this.assetAssignmentService.create(createAssetAssignmentDto);
  }

  @Put(":id")
  @Permissions("assetassignment:edit")
  @ApiOperation({ summary: "Update asset assignment" })
  @ApiBody({ type: UpdateAssetAssignmentDto })
  @ApiResponse({
    status: 200,
    description: "Asset assignment updated successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset assignment not found" })
  async update(
    @Param("id") id: string,
    @Body() updateAssetAssignmentDto: UpdateAssetAssignmentDto
  ) {
    return this.assetAssignmentService.update(id, updateAssetAssignmentDto);
  }

  @Delete(":id")
  @Permissions("assetassignment:delete")
  @ApiOperation({ summary: "Delete asset assignment" })
  @ApiResponse({
    status: 200,
    description: "Asset assignment deleted successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset assignment not found" })
  async remove(@Param("id") id: string) {
    return this.assetAssignmentService.remove(id);
  }
}
