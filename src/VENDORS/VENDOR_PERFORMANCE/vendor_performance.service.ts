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
import { CreateVendorPerformanceDto } from "./dto/create-vendor-performance.dto";
import { UpdateVendorPerformanceDto } from "./dto/update-vendor-performance.dto";
import { VendorPerformance } from "./vendor_performance.entity";
import { Op } from "sequelize";

@Injectable()
export class VendorPerformanceService {
  private readonly logger = new Logger(VendorPerformanceService.name);

  constructor(
    @Inject("VendorPerformanceRepository")
    private readonly vendorPerformanceModel: typeof VendorPerformance
  ) {}

  async create(dto: CreateVendorPerformanceDto) {
    try {
      const record = await this.vendorPerformanceModel.create(dto as any);
      return new DataResponseDto(
        record,
        true,
        "Vendor performance created successfully"
      );
    } catch (error) {
      this.logger.error(`Error creating vendor performance: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }

  async findAll(query: any) {
    try {
      const { take, skip, order, page, ...filters } = query;
      const where: any = { ...filters };

      if (filters.vendor_id) {
        where.vendor_id = filters.vendor_id;
      }
      if (
        filters.min_rating !== undefined ||
        filters.max_rating !== undefined
      ) {
        where.rating = {};
        if (filters.min_rating !== undefined)
          where.rating[Op.gte] = filters.min_rating;
        if (filters.max_rating !== undefined)
          where.rating[Op.lte] = filters.max_rating;
      }
      if (filters.from_date || filters.to_date) {
        where.last_audit_date = {};
        if (filters.from_date)
          where.last_audit_date[Op.gte] = filters.from_date;
        if (filters.to_date) where.last_audit_date[Op.lte] = filters.to_date;
      }

      const { rows, count } = await this.vendorPerformanceModel.findAndCountAll(
        {
          where,
          limit: take,
          offset: skip,
          order: [["last_audit_date", order || "DESC"]],
          distinct: true,
        }
      );
      return new PaginatedDataResponseDto(
        rows,
        true,
        "Vendor performances retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(
        `Error retrieving vendor performances: ${error.message}`
      );
      throw new UnauthorizedException(error.message);
    }
  }

  async findOne(id: number) {
    try {
      const record = await this.vendorPerformanceModel.findByPk(id);
      if (!record) throw new NotFoundException("Vendor performance not found");
      return new DataResponseDto(
        record,
        true,
        "Vendor performance retrieved successfully"
      );
    } catch (error) {
      this.logger.error(
        `Error retrieving vendor performance: ${error.message}`
      );
      throw new UnauthorizedException(error.message);
    }
  }

  async update(id: number, dto: UpdateVendorPerformanceDto) {
    try {
      const record = await this.vendorPerformanceModel.findByPk(id);
      if (!record) throw new NotFoundException("Vendor performance not found");
      const updateDto: any = { ...dto };
      if (
        updateDto.last_audit_date &&
        typeof updateDto.last_audit_date === "string"
      ) {
        updateDto.last_audit_date = new Date(updateDto.last_audit_date);
      }
      await record.update(updateDto);
      return new DataResponseDto(
        record,
        true,
        "Vendor performance updated successfully"
      );
    } catch (error) {
      this.logger.error(`Error updating vendor performance: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }

  async remove(id: number) {
    try {
      const record = await this.vendorPerformanceModel.findByPk(id);
      if (!record) throw new NotFoundException("Vendor performance not found");
      await record.destroy();
      return new DataResponseDto(
        null,
        true,
        "Vendor performance deleted successfully"
      );
    } catch (error) {
      this.logger.error(`Error deleting vendor performance: ${error.message}`);
      throw new UnauthorizedException(error.message);
    }
  }
}
