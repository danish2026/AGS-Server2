import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
} from "@nestjs/common";
import { AssetImages } from "./asset_images.entity";
import { AssetImagesCreateDto } from "./dto/asset_images_create.dto";
import { AssetImagesUpdateDto } from "./dto/asset_images_update.dto";
import { AssetImagesFilterDto } from "./dto/asset_images_filter.dto";
import { v4 as uuidv4 } from "uuid";
import * as fs from "fs";
import * as path from "path";
import { Assets } from "../ASSETS/assets.entity";

@Injectable()
export class AssetImagesService {
  constructor(
    @Inject("AssetImagesRepository")
    private assetImagesRepository: typeof AssetImages,
    @Inject("AssetsRepository")
    private assetsRepository: typeof Assets
  ) {}

  private imageDir = path.join(process.cwd(), "assets", "images");

  async findAll(filter: AssetImagesFilterDto) {
    const where: any = {};
    if (filter.asset_id) {
      where.asset_id = filter.asset_id;
    }
    return this.assetImagesRepository.findAll({ where });
  }

  async create(dto: AssetImagesCreateDto) {
    // Validate asset_id exists
    const asset = await this.assetsRepository.findByPk(dto.asset_id);
    if (!asset) throw new BadRequestException("Asset not found");

    // Create asset images record with urls array
    return this.assetImagesRepository.create({
      asset_id: dto.asset_id,
      urls: dto.urls,
      uploaded_by: dto.uploaded_by,
      date:
        "date" in dto && dto.date
          ? new Date(dto.date as string | number | Date)
          : new Date(),
    });
  }

  async update(id: string, dto: AssetImagesUpdateDto) {
    const image = await this.assetImagesRepository.findByPk(id);
    if (!image) throw new NotFoundException("Image not found");
    const updateData: any = { ...dto };
    if (dto.date) {
      updateData.date = new Date(dto.date);
    }
    await image.update(updateData);
    return image;
  }

  async remove(id: string) {
    const image = await this.assetImagesRepository.findByPk(id);
    if (!image) throw new NotFoundException("Image not found");
    // No file deletion, just remove DB record
    await image.destroy();
    return { deleted: true };
  }
}
