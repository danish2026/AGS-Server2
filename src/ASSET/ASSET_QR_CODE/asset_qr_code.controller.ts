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
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AssetQrCodeService } from "./asset_qr_code.service";
import { AssetQrCodeCreateDto } from "./dto/asset_qr_code_create.dto";
import { AssetQrCodePaginationDto } from "./dto/asset_qr_code_pagination.dto";
import { AssetQrCodeUpdateDto } from "./dto/asset_qr_code_update.dto";

@ApiTags("Asset QR Code")
@Controller("asset-qr-code")
@ApiBearerAuth()
export class AssetQrCodeController {
  constructor(private readonly service: AssetQrCodeService) {}

  @Post()
  // @Permissions("assetqrcode:create")
  @ApiOperation({ summary: "Create a new asset QR code" })
  async create(@Body() dto: AssetQrCodeCreateDto) {
    return this.service.create(dto);
  }

  @Get()
  // @Permissions("assetqrcode:view")
  @ApiOperation({ summary: "Get all asset QR codes with pagination" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: AssetQrCodePaginationDto) {
    return this.service.findAll(query);
  }

  @Get("not-generated")
  @ApiOperation({
    summary:
      "Get paginated assets without QR code generated, with asset name search",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAssetsWithoutQrCode(@Query() query: AssetQrCodePaginationDto) {
    return this.service.findAssetsWithoutQrCode(query);
  }

  @Get(":id")
  // @Permissions("assetqrcode:view")
  @ApiOperation({ summary: "Get asset QR code by ID" })
  async findOne(@Param("id") id: number) {
    return this.service.findOne(Number(id));
  }

  @Put(":id")
  // @Permissions("assetqrcode:edit")
  @ApiOperation({ summary: "Update asset QR code" })
  async update(@Param("id") id: number, @Body() dto: AssetQrCodeUpdateDto) {
    return this.service.update(Number(id), dto);
  }

  @Delete(":id")
  // @Permissions("assetqrcode:delete")
  @ApiOperation({ summary: "Delete asset QR code" })
  async remove(@Param("id") id: number) {
    return this.service.remove(Number(id));
  }
}
