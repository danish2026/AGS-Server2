import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import {
  CreateIssueCategoryDto,
  QueryIssueCategoryDto,
  UpdateIssueCategoryDto,
} from "./dto/issue_categories.dto";
import { IssueCategories } from "./issue_categories.entity";

@Injectable()
export class IssueCategoriesService {
  constructor(
    @Inject("IssueCategoriesRepository")
    private readonly issueCategoriesRepository: typeof IssueCategories
  ) {}

  async create(createDto: CreateIssueCategoryDto) {
    try {
      const category = await this.issueCategoriesRepository.create(createDto);
      return new DataResponseDto(
        category,
        true,
        "Issue category created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAllDatas() {
    try {
      const data = await this.issueCategoriesRepository.findAll({
        order: [["created_at", "DESC"]],
      });

      return new DataResponseDto(
        data,
        true,
        "Issue categories list retrieved successfully."
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryIssueCategoryDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } =
        await this.issueCategoriesRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Issue categories retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const category = await this.issueCategoriesRepository.findByPk(id);
      if (!category) throw new NotFoundException("Issue category not found");
      return new DataResponseDto(
        category,
        true,
        "Issue category retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateIssueCategoryDto) {
    try {
      const category = await this.issueCategoriesRepository.findByPk(id);
      if (!category) throw new NotFoundException("Issue category not found");
      await category.update(updateDto);
      return new DataResponseDto(
        category,
        true,
        "Issue category updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const category = await this.issueCategoriesRepository.findByPk(id);
      if (!category) throw new NotFoundException("Issue category not found");
      await category.destroy();
      return new DataResponseDto(
        null,
        true,
        "Issue category deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
