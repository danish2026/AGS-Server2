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
import { AssetCategories } from "./asset_categories.entity";
import { CreateAssetCategoryDto } from "./dto/asset_categories_create.dto";
import { AssetCategoriesPaginationDto } from "./dto/asset_categories_pagination.dto";
import { UpdateAssetCategoryDto } from "./dto/asset_categories_update.dto";

@Injectable()
export class AssetCategoriesService {
  constructor(
    @Inject("AssetCategoriesRepository")
    private readonly assetCategoriesRepository: typeof AssetCategories,
    @Inject("SEQUELIZE")
    private readonly sequelize: any
  ) {}

  async findAll(paginationDto: AssetCategoriesPaginationDto) {
    try {
      const { take, skip, order, search, page, ...filters } = paginationDto;
      const where: any = { ...filters };
      if (search) {
        where[Op.or] = [{ name: { [Op.iLike]: `%${search}%` } }];
      }
      const { count: totalItems, rows: data } =
        await this.assetCategoriesRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["name", order]],
        });
      return new PaginatedDataResponseDto(
        data,
        true,
        "Asset categories retrieved successfully",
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
      const category = await this.assetCategoriesRepository.findOne({
        where: { category_id: id },
      });
      if (!category) {
        throw new NotFoundException("Asset category not found");
      }
      return new DataResponseDto(
        category,
        true,
        "Asset category retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createDto: CreateAssetCategoryDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const category = await this.assetCategoriesRepository.create(createDto, {
        transaction,
      });
      await transaction.commit();
      return new DataResponseDto(
        category,
        true,
        "Asset category created successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateAssetCategoryDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.findOne(id);
      if (!result.status) {
        throw new NotFoundException(result.message);
      }
      const category = result.data;
      await category.update(updateDto, { transaction });
      await transaction.commit();
      const updatedCategory = await this.findOne(id);
      return new DataResponseDto(
        updatedCategory.data,
        true,
        "Asset category updated successfully"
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
      const category = result.data;
      await category.destroy({ transaction });
      await transaction.commit();
      return new DataResponseDto(
        null,
        true,
        "Asset category permanently deleted successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
