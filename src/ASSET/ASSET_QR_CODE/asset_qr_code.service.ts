import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { Assets } from "../ASSETS/assets.entity";
import { AssetQrCode } from "./asset_qr_code.entity";
import { AssetQrCodeCreateDto } from "./dto/asset_qr_code_create.dto";
import { AssetQrCodePaginationDto } from "./dto/asset_qr_code_pagination.dto";
import { AssetQrCodeUpdateDto } from "./dto/asset_qr_code_update.dto";

@Injectable()
export class AssetQrCodeService {
  constructor(
    @Inject("AssetQrCodeRepository")
    private readonly assetQrCodeRepository: typeof AssetQrCode
  ) {}

  async create(dto: AssetQrCodeCreateDto) {
    try {
      const entity = await this.assetQrCodeRepository.create(dto);
      return new DataResponseDto(
        entity,
        true,
        "Asset QR code created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(pagination: AssetQrCodePaginationDto) {
    try {
      const { take, skip, order, search, page, ...filters } = pagination;
      const where: any = { ...filters };

      if (search) {
        where[Op.or] = [
          { qrCodeData: { [Op.iLike]: `%${search}%` } },
          { "$asset.name$": { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.assetQrCodeRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          include: [
            {
              model: Assets,
              attributes: ["name"],
            },
          ],
          order: [["created_at", order]],
        });
      return new PaginatedDataResponseDto(
        data,
        true,
        "Asset QR codes retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: number) {
    try {
      const entity = await this.assetQrCodeRepository.findByPk(id, {
        include: [
          {
            model: Assets,
            attributes: ["name"],
          },
        ],
      });
      if (!entity) throw new NotFoundException("Asset QR code not found");
      return new DataResponseDto(
        entity,
        true,
        "Asset QR code retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: number, dto: AssetQrCodeUpdateDto) {
    try {
      const entity = await this.assetQrCodeRepository.findByPk(id);
      if (!entity) throw new NotFoundException("Asset QR code not found");
      await entity.update(dto);
      return new DataResponseDto(
        entity,
        true,
        "Asset QR code updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: number) {
    try {
      const entity = await this.assetQrCodeRepository.findByPk(id);
      if (!entity) throw new NotFoundException("Asset QR code not found");
      await entity.destroy();
      return new DataResponseDto(
        null,
        true,
        "Asset QR code deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAssetsWithoutQrCode(paginationDto: AssetQrCodePaginationDto) {
    try {
      const { take, skip, order, search, page } = paginationDto;
      const where: any = {};

      if (search) {
        where[Op.or] = [{ name: { [Op.iLike]: `%${search}%` } }];
      }

      // Find assets that do not have a QR code generated
      const { count: totalItems, rows: data } = await Assets.findAndCountAll({
        where: {
          ...where,
          asset_id: {
            [Op.notIn]: Sequelize.literal(`(
              SELECT DISTINCT "asset_id" 
              FROM "ASSET_QR_CODE" 
              WHERE "asset_id" IS NOT NULL
            )`),
          },
        },
        limit: take,
        offset: skip,
        order: [["created_at", order]],
      });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Assets without QR code retrieved successfully",
        totalItems
          ? Array.isArray(totalItems)
            ? totalItems.length
            : totalItems
          : 0,
        data.length,
        take,
        page
      );
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
