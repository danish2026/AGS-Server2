import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { Area } from "../../AREA/AREAS/area.entity";
import { Room } from "../../AREA/ROOMS/room.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { AssetCategories } from "../ASSET_CATEGORIES/asset_categories.entity";
import { AssetQrCode } from "../ASSET_QR_CODE/asset_qr_code.entity";
import { Assets } from "./assets.entity";
import { AssetPaginationDto } from "./dto/asset_pagination.dto";
import { CreateAssetDto } from "./dto/assets_create.dto";
import { UpdateAssetDto } from "./dto/assets_update.dto";

@Injectable()
export class AssetsService {
  constructor(
    @Inject("AssetsRepository")
    private readonly assetsRepository: typeof Assets,
    @Inject("SEQUELIZE")
    private readonly sequelize: any
  ) {}

  async findAllDatas() {
    try {
      const data = await this.assetsRepository.findAll({
        include: [
          {
            model: Area,
            attributes: ["area_name", "path"],
          },
          {
            model: AssetCategories,
            as: "category",
            attributes: ["name"],
          },
        ],
        order: [["created_at", "DESC"]],
      });
      return new DataResponseDto(
        data,
        true,
        "Assets list retrieved successfully."
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(paginationDto: AssetPaginationDto) {
    try {
      const { take, skip, order, search, page, assigned, ...filters } =
        paginationDto;
      const where: any = { ...filters };

      // Assigned/unassigned filter
      if (assigned == 1) {
        where.assigned_to = { [Op.not]: null };
      } else if (assigned == 2) {
        where.assigned_to = null;
      }

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { asset_code: { [Op.iLike]: `%${search}%` } },
          { serial_number: { [Op.iLike]: `%${search}%` } },
          { model_number: { [Op.iLike]: `%${search}%` } },
          { manufacturer: { [Op.iLike]: `%${search}%` } },
          { model: { [Op.iLike]: `%${search}%` } },
          { condition: { [Op.iLike]: `%${search}%` } },
          { warranty: { [Op.iLike]: `%${search}%` } },
        ];
      }

      if (filters.installed_date) {
        const date = new Date(filters.installed_date);
        const nextDate = new Date(date);
        nextDate.setDate(date.getDate() + 1);

        where.installed_date = {
          [Op.gte]: date,
          [Op.lt]: nextDate,
        };
      }

      if (filters.start_operation_date) {
        const date = new Date(filters.start_operation_date);
        const nextDate = new Date(date);
        nextDate.setDate(date.getDate() + 1);

        where.start_operation_date = {
          [Op.gte]: date,
          [Op.lt]: nextDate,
        };
      }

      const { count: totalItems, rows: data } =
        await this.assetsRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          include: [
            {
              model: Area,
              attributes: ["area_name", "path"],
            },
            {
              model: AssetCategories,
              as: "category",
              attributes: ["name"],
            },
          ],
          order: [["created_at", order]],
        });
      return new PaginatedDataResponseDto(
        data,
        true,
        "Assets list retrieved successfully.",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async scanData(id: string) {
    try {
      const asset = await this.assetsRepository.findOne({
        include: [
          {
            model: AssetCategories,
            as: "category",
            attributes: ["name"],
          },
          {
            model: Employees,
            as: "assigned",
            attributes: ["first_name", "last_name", "middle_name"],
          },
          {
            model: Area,
            as: "location",
            attributes: ["area_name", "path"],
            include: [
              {
                model: Room,
                attributes: ["room_name"],
              },
            ],
          },
          {
            model: AssetQrCode,
            as: "assetQrCodes",
            attributes: ["qrCodeData"],
            where: { qrCodeData: id },
          },
        ],
      });
      if (!asset) {
        throw new NotFoundException("The requested asset was not found.");
      }
      return new DataResponseDto(
        asset,
        true,
        "Asset details retrieved successfully."
      );
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const asset = await this.assetsRepository.findOne({
        where: { asset_id: id },
      });
      if (!asset) {
        throw new NotFoundException("The requested asset was not found.");
      }
      return new DataResponseDto(
        asset,
        true,
        "Asset details retrieved successfully."
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createAssetDto: CreateAssetDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const asset = await this.assetsRepository.create(createAssetDto as any, {
        transaction,
      });
      await transaction.commit();
      return new DataResponseDto(
        asset,
        true,
        "Asset has been created successfully."
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateAssetDto: UpdateAssetDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.findOne(id);
      if (!result.status) {
        throw new NotFoundException(result.message);
      }
      const asset = result.data;
      await asset.update(updateAssetDto, { transaction });
      await transaction.commit();
      const updatedAsset = await this.findOne(id);
      return new DataResponseDto(
        updatedAsset.data,
        true,
        "Asset has been updated successfully."
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.findOne(id);
      if (!result.status) {
        throw new NotFoundException(result.message);
      }
      const asset = result.data;
      await asset.destroy({ transaction });
      await transaction.commit();
      return new DataResponseDto(
        null,
        true,
        "Asset has been deleted permanently."
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
