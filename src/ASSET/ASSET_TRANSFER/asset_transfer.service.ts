import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { Assets } from "../../ASSET/ASSETS/assets.entity";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { Users } from "../../USERS/users.entity";
import { AssetTransfer } from "./asset_transfer.entity";
import { CreateAssetTransferDto } from "./dto/asset_transfer_create.dto";
import { AssetTransferPaginationDto } from "./dto/asset_transfer_pagination.dto";
import { UpdateAssetTransferDto } from "./dto/asset_transfer_update.dto";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Area } from "../../AREA/AREAS/area.entity";

@Injectable()
export class AssetTransferService {
  constructor(
    @Inject("AssetTransferRepository")
    private readonly assetTransferRepository: typeof AssetTransfer,
    @Inject("SEQUELIZE")
    private readonly sequelize: any
  ) {}

  async findAll(paginationDto: AssetTransferPaginationDto) {
    try {
      const { take, skip, order, search, page, ...filters } = paginationDto;

      const where: any = {
        ...filters,
      };

      if (search) {
        where[Op.or] = [
          { from_location_id: { [Op.iLike]: `%${search}%` } },
          { to_location_id: { [Op.iLike]: `%${search}%` } },
          { remarks: { [Op.iLike]: `%${search}%` } },
          { "$from_location.area_name$": { [Op.iLike]: `%${search}%` } },
          { "$to_location.area_name$": { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.assetTransferRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            {
              model: Assets,
              attributes: ["asset_id", "name"],
            },
            {
              model: Employees,
              attributes: ["first_name"],
            },
            {
              model: Area,
              as: "from_location",
              attributes: ["area_id", "area_name"],
            },
            {
              model: Area,
              as: "to_location",
              attributes: ["area_id", "area_name"],
            },
          ],
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Asset transfer retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      console.log("-----err", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const transfer = await this.assetTransferRepository.findOne({
        where: { movement_id: id },
        include: [
          {
            model: Assets,
            attributes: ["asset_id", "name"],
          },
          {
            model: Employees,
            attributes: ["first_name"],
          },
          {
            model: Area,
            as: "from_location",
            attributes: ["area_id", "name"],
          },
          {
            model: Area,
            as: "to_location",
            attributes: ["area_id", "name"],
          },
        ],
      });

      if (!transfer) {
        throw new NotFoundException("Asset transfer not found");
      }

      return new DataResponseDto(
        transfer,
        true,
        "Asset transfer retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createAssetTransferDto: CreateAssetTransferDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const transfer = await this.assetTransferRepository.create(
        createAssetTransferDto,
        { transaction }
      );

      // Update asset location_id after transfer
      await Assets.update(
        { location_id: createAssetTransferDto.to_location_id },
        { where: { asset_id: createAssetTransferDto.asset_id }, transaction }
      );

      await transaction.commit();

      return new DataResponseDto(
        transfer,
        true,
        "Asset transfer created successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateAssetTransferDto: UpdateAssetTransferDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const transfer = await this.assetTransferRepository.findByPk(id, {
        transaction,
      });

      if (!transfer) {
        throw new NotFoundException("Asset transfer not found");
      }

      const previousAssetId = transfer.asset_id;
      const previousToLocation = transfer.to_location_id;
      const previousFromLocation = transfer.from_location_id;
      const newAssetId = updateAssetTransferDto.asset_id || previousAssetId;
      const newToLocation =
        updateAssetTransferDto.to_location_id || previousToLocation;
      const newFromLocation =
        updateAssetTransferDto.from_location_id || previousFromLocation;

      await transfer.update(updateAssetTransferDto, { transaction });

      // If asset_id changed, revert previous asset's location_id to from_location
      if (
        updateAssetTransferDto.asset_id &&
        updateAssetTransferDto.asset_id !== previousAssetId
      ) {
        await Assets.update(
          { location_id: previousFromLocation },
          { where: { asset_id: previousAssetId }, transaction }
        );
        await Assets.update(
          { location_id: newToLocation },
          { where: { asset_id: newAssetId }, transaction }
        );
      } else {
        // Only location changed, update current asset's location_id
        await Assets.update(
          { location_id: newToLocation },
          { where: { asset_id: previousAssetId }, transaction }
        );
      }

      await transaction.commit();

      return new DataResponseDto(
        transfer,
        true,
        "Asset transfer updated successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const transfer = await this.assetTransferRepository.findByPk(id, {
        transaction,
      });

      if (!transfer) {
        throw new NotFoundException("Asset transfer not found");
      }

      await transfer.destroy({ transaction });
      await transaction.commit();

      return new DataResponseDto(
        null,
        true,
        "Asset transfer deleted successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getTransfersByAssetId(assetId: string) {
    try {
      const transfers = await this.assetTransferRepository.findAll({
        where: { asset_id: assetId },
        include: [
          {
            model: Assets,
            attributes: ["asset_id", "name"],
          },
          {
            model: Employees,
            attributes: ["first_name"],
          },
          {
            model: Area,
            as: "from_location",
            attributes: ["area_id", "name"],
          },
          {
            model: Area,
            as: "to_location",
            attributes: ["area_id", "name"],
          },
        ],
      });

      if (!transfers.length) {
        throw new NotFoundException("No transfers found for this asset");
      }

      return new DataResponseDto(
        transfers,
        true,
        "Asset transfers retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
