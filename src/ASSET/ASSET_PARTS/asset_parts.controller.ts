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
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  FileTypeValidator,
  MaxFileSizeValidator,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags, ApiConsumes, ApiBody } from "@nestjs/swagger";
import { AssetPartsService } from "./asset_parts.service";
import { AssetPartsPaginationDto } from "./dto/asset_parts_pagination.dto";
import { CreateAssetPartDto } from "./dto/asset_parts_create.dto";
import { UpdateAssetPartDto } from "./dto/asset_parts_update.dto";
import { AssetPartImageUploadDto } from "./dto/asset_part_image_upload.dto";
import { AssetPartRequestStatusDto } from "./dto/asset_part_request_status.dto";
import { UpdateUsedCountDto } from "./dto/update_used_count.dto";
import { UsePartDto } from "./dto/use_part.dto";
import { DataResponseDto } from "../../shared/dto/data-response-dto";

@Controller("asset-parts")
@ApiTags("Asset Parts")
@ApiBearerAuth()
export class AssetPartsController {
  constructor(private readonly assetPartsService: AssetPartsService) {}

  @Get()
  @ApiOperation({ 
    summary: "Get paginated list of asset parts",
    description: "Retrieve asset parts with calculated counts (total_request_count, total_used_count, remaining_count, balance_count, request_accepted). Use requested_by parameter to filter counts by specific employee. When requested_by is provided: total_request_count = 0 if any request is approved, otherwise sum of requested counts; remaining_count always shows actual value; balance_count = remaining_count - used_count."
  })
  @ApiResponse({ 
    status: 200, 
    description: "Asset parts retrieved successfully with count calculations",
    schema: {
      example: {
        statusCode: 200,
        status: true,
        message: "Asset parts retrieved successfully",
        data: [
          {
            part_id: "fe20603a-3be8-4528-9d89-81b7f8e0b776",
            part_code: "1233211",
            asset_id: "00c5265d-c6ef-4db3-a0de-ab22e41813a9",
            part_name: "string",
            part_type: "string",
            serial_number: "string",
            model_number: "string",
            manufacturer: "string",
            vendor_id: 9,
            install_date: "2025-08-05T06:09:02.301Z",
            warranty_expiry: "2025-08-05T06:09:02.301Z",
            status: "Active",
            current_value: "1000.50",
            condition: "Good",
            warranty: "2 years",
            purchase_date: "2024-01-01T00:00:00.000Z",
            start_operation_date: "2024-01-01T00:00:00.000Z",
            notes: "Some notes about the part",
            image_url: "https://example.com/image.jpg",
            count: 0,
            used_count: 5,
            remaining_count: 7,
            balance_count: 2,
            assigned_to: "13a56d32-d792-4d8f-82e4-cfcbe558dcd5",
            created_at: "2025-08-05T06:24:08.818Z",
            updated_at: "2025-08-05T06:45:44.311Z",
            total_request_count: "0",
            total_used_count: "5",
            request_accepted: true
          }
        ]
      }
    }
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: AssetPartsPaginationDto) {
    return this.assetPartsService.findAll(paginationDto);
  }

  @Get("asset/:assetId")
  @ApiOperation({ 
    summary: "Get paginated list of asset parts by asset ID",
    description: "Retrieve asset parts for a specific asset with count calculations. Use requested_by parameter to filter counts by specific employee. When requested_by is provided: total_request_count = 0 if any request is approved, otherwise sum of requested counts; remaining_count always shows actual value; balance_count = remaining_count - used_count."
  })
  @ApiResponse({ 
    status: 200, 
    description: "Asset parts retrieved successfully with count calculations",
    schema: {
      example: {
        statusCode: 200,
        status: true,
        message: "Asset parts retrieved successfully",
        data: [
          {
            part_id: "fe20603a-3be8-4528-9d89-81b7f8e0b776",
            part_code: "1233211",
            asset_id: "00c5265d-c6ef-4db3-a0de-ab22e41813a9",
            part_name: "string",
            part_type: "string",
            serial_number: "string",
            model_number: "string",
            manufacturer: "string",
            vendor_id: 9,
            install_date: "2025-08-05T06:09:02.301Z",
            warranty_expiry: "2025-08-05T06:09:02.301Z",
            status: "Active",
            current_value: "1000.50",
            condition: "Good",
            warranty: "2 years",
            purchase_date: "2024-01-01T00:00:00.000Z",
            start_operation_date: "2024-01-01T00:00:00.000Z",
            notes: "Some notes about the part",
            image_url: "https://example.com/image.jpg",
            count: 0,
            used_count: 5,
            remaining_count: 7,
            balance_count: 2,
            assigned_to: "13a56d32-d792-4d8f-82e4-cfcbe558dcd5",
            created_at: "2025-08-05T06:24:08.818Z",
            updated_at: "2025-08-05T06:45:44.311Z",
            total_request_count: "0",
            total_used_count: "5",
            request_accepted: true
          }
        ]
      }
    }
  })
  @ApiResponse({ status: 404, description: "Asset not found" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findByAssetId(
    @Param("assetId") assetId: string,
    @Query() paginationDto: AssetPartsPaginationDto
  ) {
    return this.assetPartsService.findByAssetId(assetId, paginationDto);
  }

  @Get("employee/:employeeId")
  @ApiOperation({ 
    summary: "Get paginated list of asset parts filtered by employee requests",
    description: "Retrieve asset parts with count calculations filtered by specific employee. When filtered by employee: total_request_count = 0 if any request is approved, otherwise sum of requested counts; remaining_count always shows actual value; balance_count = remaining_count - used_count."
  })
  @ApiResponse({ 
    status: 200, 
    description: "Asset parts retrieved successfully with employee-filtered counts",
    schema: {
      example: {
        statusCode: 200,
        status: true,
        message: "Asset parts retrieved successfully",
        data: [
          {
            part_id: "fe20603a-3be8-4528-9d89-81b7f8e0b776",
            part_code: "1233211",
            asset_id: "00c5265d-c6ef-4db3-a0de-ab22e41813a9",
            part_name: "string",
            part_type: "string",
            serial_number: "string",
            model_number: "string",
            manufacturer: "string",
            vendor_id: 9,
            install_date: "2025-08-05T06:09:02.301Z",
            warranty_expiry: "2025-08-05T06:09:02.301Z",
            status: "Active",
            current_value: "1000.50",
            condition: "Good",
            warranty: "2 years",
            purchase_date: "2024-01-01T00:00:00.000Z",
            start_operation_date: "2024-01-01T00:00:00.000Z",
            notes: "Some notes about the part",
            image_url: "https://example.com/image.jpg",
            count: 0,
            used_count: 5,
            remaining_count: 7,
            balance_count: 2,
            assigned_to: "13a56d32-d792-4d8f-82e4-cfcbe558dcd5",
            created_at: "2025-08-05T06:24:08.818Z",
            updated_at: "2025-08-05T06:45:44.311Z",
            total_request_count: "0",
            total_used_count: "5",
            request_accepted: true
          }
        ]
      }
    }
  })
  @ApiResponse({ status: 404, description: "Employee not found" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findByEmployeeId(
    @Param("employeeId") employeeId: string,
    @Query() paginationDto: AssetPartsPaginationDto
  ) {
    // Set the requested_by filter to the employee ID
    paginationDto.requested_by = employeeId;
    return this.assetPartsService.findAll(paginationDto);
  }

  @Get(":id")
  @ApiOperation({ 
    summary: "Get asset part by ID",
    description: "Retrieve a single asset part with count calculations (total_request_count, total_used_count, remaining_count, balance_count, request_accepted). Use requested_by parameter to filter counts by specific employee."
  })
  @ApiResponse({ 
    status: 200, 
    description: "Asset part retrieved successfully with count calculations",
    schema: {
      example: {
        statusCode: 200,
        status: true,
        message: "Asset part retrieved successfully",
        data: {
          part_id: "fe20603a-3be8-4528-9d89-81b7f8e0b776",
          part_code: "1233211",
          asset_id: "00c5265d-c6ef-4db3-a0de-ab22e41813a9",
          part_name: "string",
          part_type: "string",
          serial_number: "string",
          model_number: "string",
          manufacturer: "string",
          vendor_id: 9,
          install_date: "2025-08-05T06:09:02.301Z",
          warranty_expiry: "2025-08-05T06:09:02.301Z",
          status: "Active",
          current_value: "1000.50",
          condition: "Good",
          warranty: "2 years",
          purchase_date: "2024-01-01T00:00:00.000Z",
          start_operation_date: "2024-01-01T00:00:00.000Z",
          notes: "Some notes about the part",
          image_url: "https://example.com/image.jpg",
          count: 0,
          used_count: 5,
          remaining_count: 7,
          balance_count: 2,
          assigned_to: "13a56d32-d792-4d8f-82e4-cfcbe558dcd5",
          created_at: "2025-08-05T06:24:08.818Z",
          updated_at: "2025-08-05T06:45:44.311Z",
          total_request_count: "0",
          total_used_count: "5",
          request_accepted: true
        }
      }
    }
  })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  async findOne(@Param("id") id: string, @Query('requested_by') requestedBy?: string) {
    return this.assetPartsService.findOne(id, requestedBy);
  }

  @Post()
  @ApiOperation({ summary: "Create new asset part" })
  @ApiResponse({ status: 201, description: "Asset part created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createDto: CreateAssetPartDto) {
    return this.assetPartsService.create(createDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update asset part" })
  @ApiResponse({ status: 200, description: "Asset part updated successfully" })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  async update(@Param("id") id: string, @Body() updateDto: UpdateAssetPartDto) {
    return this.assetPartsService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete asset part" })
  @ApiResponse({ status: 200, description: "Asset part deleted successfully" })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  async remove(@Param("id") id: string) {
    return this.assetPartsService.remove(id);
  }

  @Post(":id/upload-image")
  @ApiOperation({ summary: "Upload image for asset part" })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    description: "Upload an image for the asset part",
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
          description: "Image file (JPEG, PNG, WebP supported, max 30MB)",
        },
      },
      required: ["file"],
    },
  })
  @ApiResponse({ status: 201, description: "Image uploaded successfully" })
  @ApiResponse({ status: 400, description: "Invalid file type or size" })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  @UseInterceptors(FileInterceptor("file"))
  async uploadImage(
    @Param("id") id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 1000 * 1000 * 30 }), // 30MB
          new FileTypeValidator({ fileType: /(jpe?g|png|webp)$/i }),
        ],
      })
    )
    file: Express.Multer.File
  ): Promise<DataResponseDto> {
    return this.assetPartsService.uploadImage(id, file);
  }

  @Post(":id/remove-image")
  @ApiOperation({ summary: "Remove image from asset part" })
  @ApiResponse({ status: 200, description: "Image removed successfully" })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  async removeImage(@Param("id") id: string): Promise<DataResponseDto> {
    return this.assetPartsService.removeImage(id);
  }

  @Post("request-status")
  @ApiOperation({ summary: "Update asset part request status" })
  @ApiResponse({ status: 200, description: "Request status updated successfully" })
  @ApiResponse({ status: 400, description: "Bad request - Request already processed" })
  @ApiResponse({ status: 404, description: "Asset part request not found" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateRequestStatus(@Body() requestStatusDto: AssetPartRequestStatusDto): Promise<DataResponseDto> {
    return this.assetPartsService.updateRequestStatus(requestStatusDto);
  }

  @Post("update-used-count")
  @ApiOperation({ summary: "Update used count for asset parts based on ASSET_USED_COUNT table" })
  @ApiResponse({ status: 200, description: "Used count updated successfully" })
  @ApiResponse({ status: 400, description: "Bad request - Invalid parameters" })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateUsedCount(@Body() updateUsedCountDto: UpdateUsedCountDto): Promise<DataResponseDto> {
    return this.assetPartsService.updateUsedCount(updateUsedCountDto);
  }

  @Post("recalculate-used-count")
  @ApiOperation({ summary: "Recalculate used count for all asset parts from ASSET_USED_COUNT table" })
  @ApiResponse({ status: 200, description: "Used count recalculated successfully" })
  async recalculateUsedCount(): Promise<DataResponseDto> {
    return this.assetPartsService.recalculateUsedCountForAllParts();
  }

  @Post("use-part")
  @ApiOperation({ summary: "Use asset parts and update remaining count" })
  @ApiResponse({ status: 200, description: "Parts used successfully" })
  @ApiResponse({ status: 400, description: "Not enough parts available" })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async usePart(@Body() usePartDto: UsePartDto): Promise<DataResponseDto> {
    return this.assetPartsService.usePart(usePartDto);
  }

  @Get(":id/usage-history")
  @ApiOperation({ summary: "Get usage history for a specific asset part" })
  @ApiResponse({ status: 200, description: "Usage history retrieved successfully" })
  @ApiResponse({ status: 404, description: "Asset part not found" })
  async getPartUsageHistory(
    @Param("id") id: string,
    @Query() query: any
  ): Promise<DataResponseDto> {
    return this.assetPartsService.getPartUsageHistory(id, query);
  }
} 