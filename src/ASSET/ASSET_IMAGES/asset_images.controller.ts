import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { AssetImagesService } from "./asset_images.service";
import { AssetImagesCreateDto } from "./dto/asset_images_create.dto";
import { AssetImagesUpdateDto } from "./dto/asset_images_update.dto";
import { AssetImagesFilterDto } from "./dto/asset_images_filter.dto";
import { PermissionsGuard } from "../../shared/guards/auth.guard";

@ApiTags("Asset Images")
@ApiBearerAuth()
@UseGuards(PermissionsGuard)
@Controller("asset-images")
export class AssetImagesController {
  constructor(private readonly assetImagesService: AssetImagesService) {}

  @Get()
  async findAll(@Query() filter: AssetImagesFilterDto) {
    return this.assetImagesService.findAll(filter);
  }

  @Post()
  @ApiBody({ type: AssetImagesCreateDto })
  async create(@Body() dto: AssetImagesCreateDto) {
    return this.assetImagesService.create(dto);
  }

  @Put(":id")
  async update(@Param("id") id: string, @Body() dto: AssetImagesUpdateDto) {
    return this.assetImagesService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id") id: string) {
    await this.assetImagesService.remove(id);
    return;
  }
}
