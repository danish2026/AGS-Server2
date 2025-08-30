import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op, WhereOptions } from "sequelize";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { AreaCategory } from "../AREA_CATEGORIES/area_category.entity";
import { AreaType } from "./area_type.entity";
import {
  CreateAreaTypeDto,
  QueryAreaTypeDto,
  UpdateAreaTypeDto,
} from "./dto/area-type.dto";

@Injectable()
export class AreaTypeService {
  private readonly logger = new Logger(AreaTypeService.name);
  constructor(
    @Inject("AREA_TYPE_REPOSITORY")
    private readonly repository: typeof AreaType
  ) {}

  async create(createDto: CreateAreaTypeDto): Promise<DataResponseDto> {
    try {
      // Check if type with same name already exists
      const existingType = await this.repository.findOne({
        where: { type_name: createDto.type_name },
      });

      if (existingType) {
        throw new UnauthorizedException("Type name already exists");
      }

      // Validate category exists
      if (createDto.category_id) {
        const category = await AreaCategory.findByPk(createDto.category_id);
        if (!category) {
          throw new NotFoundException("Category not found");
        }
      }

      const type = await this.repository.create({
        ...createDto,
      });
      return new DataResponseDto(type, true, "Area type created successfully");
    } catch (error) {
      this.logger.error(`Error creating area type: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryAreaTypeDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: WhereOptions = { ...filters };

      if (search) {
        where[Op.or as any] = [
          { type_name: { [Op.iLike]: `%${search}%` } },
          { type_description: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { rows, count } = await this.repository.findAndCountAll({
        where,
        limit: take,
        offset: skip,
        order: [["created_at", order || "DESC"]],
        include: [
          {
            model: AreaCategory,
            as: "category",
            attributes: ["category_id", "category_name"],
          },
        ],
        distinct: true,
      });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Area types retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error retrieving area types: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string): Promise<DataResponseDto> {
    try {
      const type = await this.repository.findOne({
        where: { area_type_id: id },
        include: [
          {
            model: AreaCategory,
            as: "category",
            attributes: ["category_id", "category_name"],
          },
        ],
      });
      if (!type) {
        throw new NotFoundException(`Area type with ID ${id} not found`);
      }
      return new DataResponseDto(type, true, "Area type fetched successfully");
    } catch (error) {
      this.logger.error(`Error fetching area type: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(
    id: string,
    updateDto: UpdateAreaTypeDto
  ): Promise<DataResponseDto> {
    try {
      const type = await this.repository.findByPk(id);
      if (!type) {
        throw new NotFoundException(`Area type not found`);
      }

      const updatedType = await type.update(updateDto);

      return new DataResponseDto(
        updatedType,
        true,
        "Area type updated successfully"
      );
    } catch (error) {
      this.logger.error(`Error updating area type: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string): Promise<DataResponseDto> {
    try {
      const type = await this.repository.findByPk(id);
      if (!type) {
        throw new NotFoundException(`Area type with ID ${id} not found`);
      }
      await type.destroy();
      return new DataResponseDto(null, true, "Area type deleted successfully");
    } catch (error) {
      this.logger.error(`Error deleting area type: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
