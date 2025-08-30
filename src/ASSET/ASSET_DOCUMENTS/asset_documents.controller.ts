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
  ApiTags
} from "@nestjs/swagger";
import { Permissions } from "../../shared/decorator/permission.decorator";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { AssetDocumentsService } from "./asset_documents.service";
import { CreateAssetDocumentDto } from "./dto/asset_documents_create.dto";
import { AssetDocumentsPaginationDto } from "./dto/asset_documents_pagination.dto";
import { UpdateAssetDocumentDto } from "./dto/asset_documents_update.dto";

@Controller("asset-documents")
@ApiTags("Asset Documents")
@ApiBearerAuth()
export class AssetDocumentsController {
  constructor(private readonly assetDocumentsService: AssetDocumentsService) {}

  @Get()
  @Permissions("assetdocuments:view")
  @ApiOperation({ summary: "Get paginated list of asset documents" })
  @ApiResponse({
    status: 200,
    description: "Asset documents retrieved successfully",
    type: PaginatedDataResponseDto,
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: AssetDocumentsPaginationDto) {
    return this.assetDocumentsService.findAll(paginationDto);
  }

  @Get(":id")
  @Permissions("assetdocuments:view")
  @ApiOperation({ summary: "Get asset document by ID" })
  @ApiResponse({
    status: 200,
    description: "Return asset document by ID",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset document not found" })
  async findOne(@Param("id") id: string) {
    return this.assetDocumentsService.findOne(id);
  }

  @Post()
  @Permissions("assetdocuments:create")
  @ApiOperation({ summary: "Create new asset document" })
  @ApiBody({ type: CreateAssetDocumentDto })
  @ApiResponse({
    status: 201,
    description: "Asset document created successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createAssetDocumentDto: CreateAssetDocumentDto) {
    return this.assetDocumentsService.create(createAssetDocumentDto);
  }

  @Put(":id")
  @Permissions("assetdocuments:edit")
  @ApiOperation({ summary: "Update asset document" })
  @ApiBody({ type: UpdateAssetDocumentDto })
  @ApiResponse({
    status: 200,
    description: "Asset document updated successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset document not found" })
  async update(
    @Param("id") id: string,
    @Body() updateAssetDocumentDto: UpdateAssetDocumentDto
  ) {
    return this.assetDocumentsService.update(id, updateAssetDocumentDto);
  }

  @Delete(":id")
  @Permissions("assetdocuments:delete")
  @ApiOperation({ summary: "Delete asset document" })
  @ApiResponse({
    status: 200,
    description: "Asset document deleted successfully",
    type: DataResponseDto,
  })
  @ApiResponse({ status: 404, description: "Asset document not found" })
  async remove(@Param("id") id: string) {
    return this.assetDocumentsService.remove(id);
  }

  @Get("asset/:assetId")
  @Permissions("assetdocuments:view")
  @ApiOperation({ summary: "Get documents by asset ID" })
  @ApiResponse({
    status: 200,
    description: "Return documents by asset ID",
    type: DataResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "No documents found for this asset",
  })
  async getByAssetId(@Param("assetId") assetId: string) {
    return this.assetDocumentsService.getDocumentsByAssetId(assetId);
  }
}
