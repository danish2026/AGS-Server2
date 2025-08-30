import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  HttpCode,
} from "@nestjs/common";
import { AssetMovementHistoryService } from "./asset-movement-history.service";
import { CreateAssetMovementHistoryDto } from "./dto/create-asset-movement-history.dto";
import { UpdateAssetMovementHistoryDto } from "./dto/update-asset-movement-history.dto";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";

@ApiTags("Asset Movement History")
@Controller("asset-movement-history")
@ApiBearerAuth()
export class AssetMovementHistoryController {
  constructor(
    private readonly assetMovementHistoryService: AssetMovementHistoryService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createDto: CreateAssetMovementHistoryDto) {
    return await this.assetMovementHistoryService.create(createDto);
  }

  @Get()
  async findAll() {
    return await this.assetMovementHistoryService.findAll();
  }

  @Get(":id")
  async findOne(@Param("id") id: string) {
    return await this.assetMovementHistoryService.findOne(id);
  }

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateAssetMovementHistoryDto
  ) {
    return await this.assetMovementHistoryService.update(id, updateDto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id") id: string) {
    return await this.assetMovementHistoryService.remove(id);
  }
}
