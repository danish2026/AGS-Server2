import {
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { QueryTicketDto } from "../../TICKETS/TICKET/dto/tickets.dto";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { AreaCategory } from "./area_category.entity";
import {
  CreateAreaCategoryDto,
  UpdateAreaCategoryDto,
} from "./dto/area-categories.dto";

@Injectable()
export class AreaCategoryService {
  private readonly logger = new Logger(AreaCategoryService.name);

  constructor(
    @Inject("AREA_CATEGORY_REPOSITORY")
    private readonly repository: typeof AreaCategory
  ) {}

  async create(createDto: CreateAreaCategoryDto): Promise<DataResponseDto> {
    try {
      // Check if category with same name already exists
      const existingCategory = await this.repository.findOne({
        where: { category_name: createDto.category_name },
      });

      if (existingCategory) {
        throw new HttpException("Category name already exists", 400);
      }

      const category = await this.repository.create({
        ...createDto,
      });
      return new DataResponseDto(
        category,
        true,
        "Category created successfully"
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(
        "An error occurred while creating the category"
      );
    }
  }

  async findAll(query: QueryTicketDto) {
    try {
      const { take, skip, order, search, page, assigned, ...filters } = query;
      const where: any = { ...filters };

      // Advanced search functionality
      if (search) {
        where[Op.or as any] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { ticket_number: { [Op.iLike]: `%${search}%` } },
          { resolution_notes: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { rows, count } = await this.repository.findAndCountAll({
        where,
        limit: take,
        offset: skip,
        order: [["created_at", order || "DESC"]],
        distinct: true,
      });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Tickets retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error retrieving tickets: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string): Promise<DataResponseDto> {
    try {
      const category = await this.repository.findOne({
        where: { category_id: id },
      });
      if (!category) {
        throw new NotFoundException(`Category with ID ${id} not found`);
      }
      return new DataResponseDto(
        category,
        true,
        "Category fetched successfully"
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(
        "An error occurred while fetching the category"
      );
    }
  }

  async update(
    id: string,
    updateDto: UpdateAreaCategoryDto
  ): Promise<DataResponseDto> {
    try {
      const category = await this.repository.findByPk(id);
      if (!category) {
        throw new NotFoundException(`Category not found`);
      }

      if (updateDto.category_name) {
        const existingCategory = await this.repository.findOne({
          where: {
            category_name: updateDto.category_name,
            category_id: { [Op.ne]: id },
          },
        });
        if (existingCategory) {
          throw new HttpException("Category name already exists", 400);
        }
      }

      await category.update(updateDto);
      return new DataResponseDto(
        category,
        true,
        "Category updated successfully"
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(
        "An error occurred while updating the category"
      );
    }
  }

  async remove(id: string): Promise<DataResponseDto> {
    try {
      const category = await this.repository.findByPk(id);
      if (!category) {
        throw new NotFoundException(`Category with ID ${id} not found`);
      }
      await category.destroy();
      return new DataResponseDto(null, true, "Category deleted successfully");
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(
        "An error occurred while deleting the category"
      );
    }
  }
}
