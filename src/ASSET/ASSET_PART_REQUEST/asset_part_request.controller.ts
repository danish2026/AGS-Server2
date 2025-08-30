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
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { AssetPartRequestService } from "./asset_part_request.service";
import { AssetPartRequestPaginationDto } from "./dto/asset_part_request_pagination.dto";
import { CreateAssetPartRequestDto } from "./dto/asset_part_request_create.dto";
import { UpdateAssetPartRequestDto } from "./dto/asset_part_request_update.dto";
import { ApproveAssetPartRequestDto } from "./dto/asset_part_request_approve.dto";
import { RejectAssetPartRequestDto } from "./dto/asset_part_request_reject.dto";

@Controller("asset-part-requests")
@ApiTags("Asset Part Requests")
@ApiBearerAuth()
export class AssetPartRequestController {
  constructor(private readonly assetPartRequestService: AssetPartRequestService) {}

  @Get()
  @ApiOperation({ summary: "Get paginated list of asset part requests" })
  @ApiResponse({ status: 200, description: "Asset part requests retrieved successfully" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: AssetPartRequestPaginationDto) {
    return this.assetPartRequestService.findAll(paginationDto);
  }

  @Get("asset/:assetId")
  @ApiOperation({ summary: "Get paginated list of asset part requests by asset ID" })
  @ApiResponse({ status: 200, description: "Asset part requests retrieved successfully" })
  @ApiResponse({ status: 404, description: "Asset not found" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findByAssetId(
    @Param("assetId") assetId: string,
    @Query() paginationDto: AssetPartRequestPaginationDto
  ) {
    return this.assetPartRequestService.findByAssetId(assetId, paginationDto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get asset part request by ID" })
  @ApiResponse({ status: 200, description: "Return asset part request by ID" })
  @ApiResponse({ status: 404, description: "Asset part request not found" })
  async findOne(@Param("id") id: string) {
    return this.assetPartRequestService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: "Create new asset part request" })
  @ApiResponse({ status: 201, description: "Asset part request created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createDto: CreateAssetPartRequestDto) {
    return this.assetPartRequestService.create(createDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update asset part request" })
  @ApiResponse({ status: 200, description: "Asset part request updated successfully" })
  @ApiResponse({ status: 404, description: "Asset part request not found" })
  async update(@Param("id") id: string, @Body() updateDto: UpdateAssetPartRequestDto) {
    return this.assetPartRequestService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete asset part request" })
  @ApiResponse({ status: 200, description: "Asset part request deleted successfully" })
  @ApiResponse({ status: 404, description: "Asset part request not found" })
  async remove(@Param("id") id: string) {
    return this.assetPartRequestService.remove(id);
  }

  @Post(":id/approve")
  @ApiOperation({ summary: "Approve asset part request" })
  @ApiResponse({ status: 200, description: "Asset part request approved successfully" })
  @ApiResponse({ status: 400, description: "Request is not in pending status" })
  @ApiResponse({ status: 404, description: "Asset part request not found" })
  async approveRequest(
    @Param("id") id: string,
    @Body() body: ApproveAssetPartRequestDto
  ) {
    return this.assetPartRequestService.approveRequest(
      id,
      body.approved_by,
      body.approval_notes
    );
  }

  @Post(":id/reject")
  @ApiOperation({ summary: "Reject asset part request" })
  @ApiResponse({ status: 200, description: "Asset part request rejected successfully" })
  @ApiResponse({ status: 400, description: "Request is not in pending status" })
  @ApiResponse({ status: 404, description: "Asset part request not found" })
  async rejectRequest(
    @Param("id") id: string,
    @Body() body: RejectAssetPartRequestDto
  ) {
    return this.assetPartRequestService.rejectRequest(
      id,
      body.approved_by,
      body.approval_notes
    );
  }

  @Get(":id/used-count")
  @ApiOperation({ summary: "Get used count information for asset part request" })
  @ApiResponse({ status: 200, description: "Used count information retrieved successfully" })
  @ApiResponse({ status: 404, description: "Asset part request not found" })
  async getUsedCount(@Param("id") id: string) {
    return this.assetPartRequestService.getUsedCount(id);
  }

  @Post(":id/used-count")
  @ApiOperation({ summary: "Update used count for asset part request" })
  @ApiResponse({ status: 200, description: "Used count updated successfully" })
  @ApiResponse({ status: 400, description: "Bad request - validation error" })
  @ApiResponse({ status: 404, description: "Asset part request not found" })
  async updateUsedCount(
    @Param("id") id: string,
    @Body() body: { used_count: number; usage_notes?: string }
  ) {
    return this.assetPartRequestService.updateUsedCount(id, body.used_count, body.usage_notes);
  }

  @Get("part/:partId/used-counts")
  @ApiOperation({ summary: "Get all used count records for a specific asset part" })
  @ApiResponse({ status: 200, description: "Used count records retrieved successfully" })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  async getUsedCountsByPart(@Param("partId") partId: string) {
    return this.assetPartRequestService.getUsedCountsByPart(partId);
  }
} 