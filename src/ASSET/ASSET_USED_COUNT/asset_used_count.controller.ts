import { Controller, Post, Body, Get, Param, UseGuards } from "@nestjs/common";
import { AssetUsedCountService } from "./asset_used_count.service";
import { CreateAssetUsedCountDto } from "./dto/asset_used_count_create.dto";
import { PermissionsGuard } from "../../shared/guards/auth.guard";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { DataResponseDto } from "../../shared/dto/data-response-dto";

@ApiTags("Asset Used Count")
@Controller("asset-used-count")
@UseGuards(PermissionsGuard)
@ApiBearerAuth()
export class AssetUsedCountController {
  constructor(private readonly assetUsedCountService: AssetUsedCountService) {}

  @Post()
  @ApiOperation({ summary: "Create a new asset used count record" })
  @ApiResponse({ 
    status: 201, 
    description: "Asset used count record created successfully" 
  })
  @ApiResponse({ 
    status: 400, 
    description: "Bad request - validation error" 
  })
  async create(@Body() createDto: CreateAssetUsedCountDto) {
    return await this.assetUsedCountService.create(createDto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get asset used count record by ID" })
  @ApiResponse({ 
    status: 200, 
    description: "Asset used count record found" 
  })
  @ApiResponse({ 
    status: 404, 
    description: "Asset used count record not found" 
  })
  async findOne(@Param("id") id: string) {
    return await this.assetUsedCountService.findOne(id);
  }

  @Post("update-part-used-count/:partId")
  @ApiOperation({ summary: "Update used count for a specific asset part" })
  @ApiResponse({ 
    status: 200, 
    description: "Asset part used count updated successfully" 
  })
  @ApiResponse({ 
    status: 404, 
    description: "Asset part not found" 
  })
  async updatePartUsedCount(@Param("partId") partId: string) {
    const result = await this.assetUsedCountService.updateAssetPartUsedCountForPart(partId);
    return new DataResponseDto(
      result,
      true,
      "Asset part used count updated successfully"
    );
  }

  @Post("recalculate-all-parts")
  @ApiOperation({ summary: "Recalculate used count for all asset parts" })
  @ApiResponse({ 
    status: 200, 
    description: "All asset parts used count recalculated successfully" 
  })
  async recalculateAllParts() {
    const result = await this.assetUsedCountService.recalculateAllAssetPartsUsedCount();
    return new DataResponseDto(
      result,
      true,
      `Used count recalculated for ${result.summary.successful_updates} parts successfully`
    );
  }
} 