import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { CreateVendorDto } from "./dto/create-vendor.dto";
import { QueryVendorDto } from "./dto/query-vendor.dto";
import { UpdateVendorDto } from "./dto/update-vendor.dto";
import { Vendor } from "./vendors.entity";
import { AssetVendor } from "./asset_vendor.entity";
import { AssetCategories } from "../../ASSET/ASSET_CATEGORIES/asset_categories.entity";

@Injectable()
export class VendorsService {
  constructor(
    @Inject("VendorRepository")
    private readonly vendorRepository: typeof Vendor
  ) {}

  async create(createVendorDto: CreateVendorDto): Promise<Vendor> {
    try {
      // Destructure category_ids from the DTO
      const { category_ids, ...vendorData } = createVendorDto;
      // Create the vendor
      const vendor = await this.vendorRepository.create({ ...vendorData });
      // If category_ids are provided, create AssetVendor entries
      if (
        category_ids &&
        Array.isArray(category_ids) &&
        category_ids.length > 0
      ) {
        await Promise.all(
          category_ids.map((category_id) =>
            AssetVendor.create({ vendor_id: vendor.vendor_id, category_id })
          )
        );
      }
      return vendor;
    } catch (error) {
      if (
        error.name === "SequelizeValidationError" ||
        error.name === "SequelizeUniqueConstraintError"
      ) {
        const messages = error.errors?.map((e: any) => e.message) || [
          error.message,
        ];
        throw new BadRequestException(messages);
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async findAll(query: QueryVendorDto) {
    try {
      // Parse pagination params with defaults
      const page = Number(query.page) > 0 ? Number(query.page) : 1;
      const take = Number(query.take) > 0 ? Number(query.take) : 10;
      const skip = (page - 1) * take;
      const order = query.order || "created_at";
      const search = query.search;

      // Remove pagination and search params from filters
      const filters = { ...query };
      delete filters.page;
      delete filters.take;
      delete filters.skip;
      delete filters.order;
      delete filters.search;

      // Build where clause
      const where: any = {};

      // Add filters only if they have values
      Object.keys(filters).forEach((key) => {
        if (
          filters[key] !== undefined &&
          filters[key] !== null &&
          filters[key] !== ""
        ) {
          where[key] = filters[key];
        }
      });

      // Add search functionality
      if (search) {
        where[Op.or] = [
          { business_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { contact_person: { [Op.iLike]: `%${search}%` } },
          { phone: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.vendorRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [[order, "DESC"]],
          include: [
            {
              model: AssetVendor,
              as: "asset_vendor_categories",
              attributes: ["asset_vendor_id"],
              include: [
                {
                  model: AssetCategories,
                  as: "category",
                  attributes: ["category_id", "name"],
                },
              ],
            },
          ],
        });

      console.log(
        `Found ${totalItems} vendors matching criteria, returning ${data.length} items`
      );

      return {
        data,
        success: true,
        message: "Vendors retrieved successfully",
        totalItems,
        page,
        take,
        skip,
        pageCount: Math.ceil(totalItems / take),
      };
    } catch (error) {
      console.error("Error in findAll:", error);
      throw new InternalServerErrorException(error.message);
    }
  }

  // Helper method to check if there are any vendors in the database
  async checkVendorsExist(): Promise<{ exists: boolean; count: number }> {
    try {
      const count = await this.vendorRepository.count();
      return { exists: count > 0, count };
    } catch (error) {
      console.error("Error checking vendors:", error);
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: string): Promise<Vendor> {
    try {
      const vendor = await this.vendorRepository.findByPk(id);
      if (!vendor) {
        throw new NotFoundException(`Vendor with id ${id} not found`);
      }
      return vendor;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async update(
    id: string,
    updateVendorDto: UpdateVendorDto
  ): Promise<[number, Vendor[]]> {
    try {
      const vendor = await this.vendorRepository.findByPk(id);

      if (!vendor) {
        throw new NotFoundException(`Vendor with id ${id} not found`);
      }

      return this.vendorRepository.update(updateVendorDto, {
        where: { vendor_id: id },
        returning: true,
      });
    } catch (error) {
      if (
        error.name === "SequelizeValidationError" ||
        error.name === "SequelizeUniqueConstraintError"
      ) {
        const messages = error.errors?.map((e: any) => e.message) || [
          error.message,
        ];
        throw new BadRequestException(messages);
      }
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async remove(id: string): Promise<number> {
    try {
      const vendor = await this.vendorRepository.findByPk(id);

      if (!vendor) {
        throw new NotFoundException(`Vendor with id ${id} not found`);
      }
      return this.vendorRepository.destroy({ where: { vendor_id: id } });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }
}
