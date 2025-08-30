import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { Users } from "../../USERS/users.entity";
import { Assets } from "../ASSETS/assets.entity";
import { AssetRetirement } from "./asset_retirement.entity";
import { CreateAssetRetirementDto } from "./dto/asset_retirement_create.dto";
import { AssetRetirementPaginationDto } from "./dto/asset_retirement_pagination.dto";
import { UpdateAssetRetirementDto } from "./dto/asset_retirement_update.dto";
import { Employees } from "../../EMPLOYEES/employees.entity";

@Injectable()
export class AssetRetirementService {
  constructor(
    @Inject("AssetRetirementRepository")
    private readonly assetRetirementRepository: typeof AssetRetirement,
    @Inject("SEQUELIZE")
    private readonly sequelize: any
  ) {}

  async findAll(paginationDto: AssetRetirementPaginationDto) {
    try {
      const { take, skip, order, search, page, ...filters } = paginationDto;
      const where: any = { ...filters };
      if (search) {
        where[Op.or] = [
          { reason: { [Op.iLike]: `%${search}%` } },
          { notes: { [Op.iLike]: `%${search}%` } },
          { "$asset.name$": { [Op.iLike]: `%${search}%` } },
          { "$employee.user.full_name$": { [Op.iLike]: `%${search}%` } },
        ];
      }
      const { count: totalItems, rows: data } =
        await this.assetRetirementRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            { model: Assets, attributes: ["name"] },
            {
              model: Employees,
              attributes: ["first_name"],
              include: [{
                model: Users,
                attributes: ['full_name']
              }]
            },
          ],
        });
      return new PaginatedDataResponseDto(
        data,
        true,
        "Asset retirements retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const retirement = await this.assetRetirementRepository.findOne({
        where: { retirement_id: id },
        include: [Assets, Users],
      });
      if (!retirement) {
        throw new NotFoundException("Asset retirement not found");
      }
      return new DataResponseDto(
        retirement,
        true,
        "Asset retirement retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createAssetRetirementDto: CreateAssetRetirementDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const dataToCreate = {
        ...createAssetRetirementDto,
        date: new Date(createAssetRetirementDto.date),
      };
      const retirement = await this.assetRetirementRepository.create(
        dataToCreate,
        { transaction }
      );

      // Update asset status to 'Retired' after retirement creation
      await Assets.update(
        { status: "Retired" },
        { where: { asset_id: createAssetRetirementDto.asset_id }, transaction }
      );

      await transaction.commit();
      return new DataResponseDto(
        retirement,
        true,
        "Asset retirement created successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateAssetRetirementDto: UpdateAssetRetirementDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const retirement = await this.assetRetirementRepository.findByPk(id, {
        transaction,
      });
      if (!retirement) {
        throw new NotFoundException("Asset retirement not found");
      }
      const previousAssetId = retirement.asset_id;
      const newAssetId = updateAssetRetirementDto.asset_id || previousAssetId;
      const dataToUpdate = {
        ...updateAssetRetirementDto,
        ...(updateAssetRetirementDto.date && {
          date: new Date(updateAssetRetirementDto.date),
        }),
      };
      await retirement.update(dataToUpdate, { transaction });

      // If asset_id changed, set previous asset to 'Active'
      if (
        updateAssetRetirementDto.asset_id &&
        updateAssetRetirementDto.asset_id !== previousAssetId
      ) {
        await Assets.update(
          { status: "Active" },
          { where: { asset_id: previousAssetId }, transaction }
        );
      }
      // Set the (new or same) asset to 'Retired'
      await Assets.update(
        { status: "Retired" },
        { where: { asset_id: newAssetId }, transaction }
      );

      await transaction.commit();
      return new DataResponseDto(
        retirement,
        true,
        "Asset retirement updated successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const retirement = await this.assetRetirementRepository.findByPk(id, {
        transaction,
      });
      if (!retirement) {
        throw new NotFoundException("Asset retirement not found");
      }
      await retirement.destroy({ transaction });
      await transaction.commit();
      return new DataResponseDto(
        null,
        true,
        "Asset retirement deleted successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
