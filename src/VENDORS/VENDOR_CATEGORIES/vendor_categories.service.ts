import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { Op } from "sequelize";
import { CreateVendorCategoryDto } from "./dto/create-vendor-category.dto";
import { QueryVendorCategoryDto } from "./dto/query-vendor-category.dto";
import { UpdateVendorCategoryDto } from "./dto/update-vendor-category.dto";
import { VendorCategories } from "./vendor_categories.entity";

@Injectable()
export class VendorCategoriesService {
  private readonly logger = new Logger(VendorCategoriesService.name);

  constructor(
    @Inject("VendorCategoriesRepository")
    private readonly vendorCategoriesRepository: typeof VendorCategories
  ) {}

  async create(createDto: CreateVendorCategoryDto) {
    try {
      const record = await this.vendorCategoriesRepository.create({ ...createDto });
      return new DataResponseDto(
        record,
        true,
        "Vendor category created successfully"
      );
    } catch (error) {
      this.logger.error(`Error creating vendor category: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }

  async findAll(query: QueryVendorCategoryDto) {
    try {
      const page = Number(query.page) > 0 ? Number(query.page) : 1;
      const take = Number(query.take) > 0 ? Number(query.take) : 10;
      const skip = (page - 1) * take;
      const order = query.order || "created_at";
      const search = query.search;
      const filters = { ...query };
      delete filters.page;
      delete filters.take;
      delete filters.skip;
      delete filters.order;
      delete filters.search;
      const where: any = { ...filters };
      if (search) {
        where[Op.or] = [
          { category_name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ];
      }
      const { count, rows } = await this.vendorCategoriesRepository.findAndCountAll({
        where,
        limit: take,
        offset: skip,
        order: [[order, "DESC"]],
        distinct: true,
      });
      return new PaginatedDataResponseDto(
        rows,
        true,
        "Vendor categories retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error fetching vendor categories: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }

  async findOne(id: string) {
    try {
      const record = await this.vendorCategoriesRepository.findByPk(id);
      if (!record) throw new NotFoundException("Vendor category not found");
      return new DataResponseDto(
        record,
        true,
        "Vendor category retrieved successfully"
      );
    } catch (error) {
      this.logger.error(`Error retrieving vendor category: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }

  async update(id: string, updateDto: UpdateVendorCategoryDto) {
    try {
      const record = await this.vendorCategoriesRepository.findByPk(id);
      if (!record) throw new NotFoundException("Vendor category not found");
      await record.update(updateDto);
      return new DataResponseDto(
        record,
        true,
        "Vendor category updated successfully"
      );
    } catch (error) {
      this.logger.error(`Error updating vendor category: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }

  async remove(id: string) {
    try {
      const record = await this.vendorCategoriesRepository.findByPk(id);
      if (!record) throw new NotFoundException("Vendor category not found");
      await record.destroy();
      return new DataResponseDto(
        null,
        true,
        "Vendor category deleted successfully"
      );
    } catch (error) {
      this.logger.error(`Error deleting vendor category: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }
} 