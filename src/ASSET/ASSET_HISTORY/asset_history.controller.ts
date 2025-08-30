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
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { AssetHistoryService } from "./asset_history.service";
import {
  CreateAssetHistoryDto,
  QueryAssetHistoryDto,
  UpdateAssetHistoryDto,
  ComprehensiveAssetHistoryDto,
  DetailedAssetHistoryDto,
} from "./dto/asset_history.dto";
import { Public } from "../../shared/decorator/public.decorator";

@ApiTags("Asset History")
@Controller("asset-history")
@ApiBearerAuth()
export class AssetHistoryController {
  constructor(private readonly assetHistoryService: AssetHistoryService) {}

  @Post()
  @ApiOperation({ summary: "Create asset history" })
  @ApiResponse({
    status: 201,
    description: "Asset history created successfully",
  })
  async create(@Body() createDto: CreateAssetHistoryDto) {
    return await this.assetHistoryService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all asset histories with pagination" })
  @ApiResponse({
    status: 200,
    description: "Asset histories retrieved successfully",
  })
  async findAll(@Query() query: QueryAssetHistoryDto) {
    return await this.assetHistoryService.findAll(query);
  }

  @Get("comprehensive")
  @ApiOperation({
    summary:
      "Get comprehensive asset history including tickets, parts, and asset changes",
    description:
      "Retrieves complete history of an asset including all tickets, parts changes, and asset modifications with detailed status information",
  })
  @ApiResponse({
    status: 200,
    description: "Comprehensive asset history retrieved successfully",
    schema: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        message: { type: "string" },
        data: {
          type: "object",
          properties: {
            asset: {
              type: "object",
              properties: {
                asset_id: { type: "string" },
                asset_code: { type: "string" },
                name: { type: "string" },
                status: { type: "string" },
              },
            },
            history: { type: "array" },
            tickets: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  ticket_id: { type: "string" },
                  ticket_number: { type: "string" },
                  title: { type: "string" },
                  status: { type: "string" },
                  status_info: {
                    type: "object",
                    properties: {
                      status: { type: "string" },
                      is_open: { type: "boolean" },
                      is_in_progress: { type: "boolean" },
                      is_resolved: { type: "boolean" },
                      is_closed: { type: "boolean" },
                      is_reopened: { type: "boolean" },
                      is_overdue: { type: "boolean" },
                      days_since_created: { type: "number" },
                      days_since_reported: { type: "number" },
                    },
                  },
                },
              },
            },
            parts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  part_id: { type: "string" },
                  part_name: { type: "string" },
                  status: { type: "string" },
                  status_info: {
                    type: "object",
                    properties: {
                      status: { type: "string" },
                      is_active: { type: "boolean" },
                      is_faulty: { type: "boolean" },
                      is_replaced: { type: "boolean" },
                      is_retired: { type: "boolean" },
                      is_warranty_expired: { type: "boolean" },
                      days_since_install: { type: "number" },
                      usage_percentage: { type: "number" },
                    },
                  },
                },
              },
            },
            summary: {
              type: "object",
              properties: {
                total_history_entries: { type: "number" },
                total_tickets: { type: "number" },
                total_parts: { type: "number" },
                maintenance_tickets: { type: "number" },
                active_parts: { type: "number" },
                ticket_status_breakdown: {
                  type: "object",
                  properties: {
                    open: { type: "number" },
                    "in-progress": { type: "number" },
                    resolved: { type: "number" },
                    closed: { type: "number" },
                    Reopened: { type: "number" },
                  },
                },
                ticket_type_breakdown: {
                  type: "object",
                  properties: {
                    Maintenance: { type: "number" },
                    Electrical: { type: "number" },
                    Safety: { type: "number" },
                    Damage: { type: "number" },
                    Others: { type: "number" },
                  },
                },
                part_status_breakdown: {
                  type: "object",
                  properties: {
                    Active: { type: "number" },
                    Faulty: { type: "number" },
                    Replaced: { type: "number" },
                    Retired: { type: "number" },
                  },
                },
              },
            },
          },
        },
      },
    },
  })
  async getComprehensiveHistory(@Query() query: ComprehensiveAssetHistoryDto) {
    return await this.assetHistoryService.getComprehensiveAssetHistory(query);
  }

  @Get("detailed")
  @Public()
  @ApiOperation({
    summary: "Get detailed asset information with maintenance history",
    description:
      "Retrieves detailed asset information including maintenance history and additional technical specifications",
  })
  @ApiResponse({
    status: 200,
    description: "Detailed asset information retrieved successfully",
    schema: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        message: { type: "string" },
        data: {
          type: "object",
          properties: {
            asset_id: { type: "string" },
            asset_code: { type: "string" },
            name: { type: "string" },
            category_id: { type: "string" },
            serial_number: { type: "string" },
            model_number: { type: "string" },
            manufacturer: { type: "string" },
            purchase_date: { type: "string" },
            warranty_expiry: { type: "string" },
            model: { type: "string" },
            condition: { type: "string" },
            warranty: { type: "string" },
            installed_date: { type: "string" },
            start_operation_date: { type: "string" },
            notes: { type: "string" },
            assigned_to: { type: "string" },
            location_id: { type: "string" },
            vendor_id: { type: "string" },
            status: { type: "string" },
            current_value: { type: "string" },
            created_at: { type: "string" },
            updated_at: { type: "string" },
            maintenance_history: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  maintenance_id: { type: "string" },
                  date: { type: "string" },
                  performed_by: { type: "string" },
                  description: { type: "string" },
                  cost: { type: "string" },
                  vendor: { type: "string" },
                },
              },
            },
            additional_info: {
              type: "object",
              properties: {
                capacity_btu: { type: "string" },
                power_supply: { type: "string" },
                cooling_area: { type: "string" },
                energy_rating: { type: "string" },
                refrigerant_type: { type: "string" },
                remote_control: { type: "boolean" },
                smart_control_enabled: { type: "boolean" },
                last_service_due: { type: "string" },
              },
            },
          },
        },
      },
    },
  })
  async getDetailedAssetHistory(@Query() query: DetailedAssetHistoryDto) {
    return await this.assetHistoryService.getDetailedAssetHistory(query);
  }

  @Get("maintenance/:assetId")
  @ApiOperation({
    summary: "Get maintenance history for a specific asset",
    description:
      "Retrieves all maintenance tickets and history for a specific asset with detailed information",
  })
  @ApiResponse({
    status: 200,
    description: "Maintenance history retrieved successfully",
    schema: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        message: { type: "string" },
        data: {
          type: "array",
          items: {
            type: "object",
            properties: {
              maintenance_id: { type: "string" },
              ticket_number: { type: "string" },
              title: { type: "string" },
              description: { type: "string" },
              status: { type: "string" },
              priority: { type: "string" },
              priority_level: { type: "number" },
              date: { type: "string" },
              created_date: { type: "string" },
              due_date: { type: "string" },
              resolved_date: { type: "string" },
              closed_date: { type: "string" },
              performed_by: { type: "string" },
              assigned_to: { type: "string" },
              reported_by: { type: "string" },
              resolution_notes: { type: "string" },
              estimated_hours: { type: "number" },
              actual_hours: { type: "number" },
              cost: { type: "string" },
              vendor: { type: "string" },
              escalation_level: { type: "number" },
              source: { type: "string" },
              source_note: { type: "string" },
            },
          },
        },
        meta: {
          type: "object",
          properties: {
            totalItems: { type: "number" },
            itemsPerPage: { type: "number" },
            totalPages: { type: "number" },
            currentPage: { type: "number" },
          },
        },
      },
    },
  })
  async getMaintenanceHistory(
    @Param("assetId") assetId: string,
    @Query() query: any
  ) {
    return await this.assetHistoryService.getMaintenanceHistoryByAssetId(
      assetId,
      query
    );
  }

  @Post("maintenance/:assetId/sample")
  @ApiOperation({
    summary: "Create sample maintenance tickets for testing",
    description:
      "Creates sample maintenance tickets for a specific asset to test the maintenance history functionality",
  })
  @ApiResponse({
    status: 201,
    description: "Sample maintenance tickets created successfully",
  })
  async createSampleMaintenanceTickets(@Param("assetId") assetId: string) {
    return await this.assetHistoryService.createSampleMaintenanceTickets(
      assetId
    );
  }

  @Get(":id")
  @ApiOperation({ summary: "Get asset history by ID" })
  @ApiResponse({
    status: 200,
    description: "Asset history retrieved successfully",
  })
  async findOne(@Param("id") id: string) {
    return await this.assetHistoryService.findOne(id);
  }

  @Get("asset/:assetId")
  @ApiOperation({ summary: "Get asset history for specific asset" })
  @ApiResponse({
    status: 200,
    description: "Asset history for specific asset retrieved successfully",
  })
  async findByAssetId(
    @Param("assetId") assetId: string,
    @Query() query: QueryAssetHistoryDto
  ) {
    return await this.assetHistoryService.findByAssetId(assetId, query);
  }

  @Get("part/:partId")
  @ApiOperation({ summary: "Get asset history for specific part" })
  @ApiResponse({
    status: 200,
    description: "Asset history for specific part retrieved successfully",
  })
  async findByPartId(
    @Param("partId") partId: string,
    @Query() query: QueryAssetHistoryDto
  ) {
    return await this.assetHistoryService.findByPartId(partId, query);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update asset history" })
  @ApiResponse({
    status: 200,
    description: "Asset history updated successfully",
  })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateAssetHistoryDto
  ) {
    return await this.assetHistoryService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete asset history" })
  @ApiResponse({
    status: 200,
    description: "Asset history deleted successfully",
  })
  async remove(@Param("id") id: string) {
    return await this.assetHistoryService.remove(id);
  }
}
