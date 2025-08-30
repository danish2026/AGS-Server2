import {
  Inject,
  Injectable,
  Logger,
  NotFoundException, // Add Logger import
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { AreaCategory } from "../AREA_CATEGORIES/area_category.entity";
import { AreaType } from "../AREA_TYPES/area_type.entity";
import { Area } from "./area.entity";
import { AreaQueryDto, CreateAreaDto, UpdateAreaDto } from "./dto/areas.dto";
import { Room } from "../ROOMS/room.entity";
import { RoomService } from "../ROOMS/room.service";

@Injectable()
export class AreaService {
  private readonly logger = new Logger(AreaService.name);
  constructor(
    @Inject("AreaProvider")
    private readonly repository: typeof Area,
    private readonly roomService: RoomService
  ) {}

  async create(createDto: CreateAreaDto): Promise<any> {
    try {
      const path = await this.generatePath(
        createDto.parent_area,
        createDto.area_name
      );
      const area = await this.repository.create({
        ...createDto,
        path: path,
      });

      // Room allocation logic
      if (createDto.roomAllocate) {
        await this.roomService.create({
          room_name: `Room for ${createDto.area_name}`,
          area_id: area.area_id,
        });
      }

      return new DataResponseDto(area, true, "area created successfully");
    } catch (error) {
      this.logger.error(`Error creating area: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  // async findAll(params: AreaQueryDto): Promise<DataResponseDto> {
  //   try {
  //     const { take, skip, order, search, page, ...filters } = params;

  //     const whereClause: any = {};

  //     // Add search functionality to main area_name
  //     if (search) {
  //       whereClause[Op.or] = [{ area_name: { [Op.iLike]: `%${search}%` } }];
  //     }

  //     // Ensure order is always 'ASC' or 'DESC', default to 'DESC'
  //     const sortOrder =
  //       order && ["ASC", "DESC"].includes(order.toUpperCase())
  //         ? order.toUpperCase()
  //         : "DESC";

  //     const include = [
  //       {
  //         model: Area,
  //         as: "parentArea",
  //         required: false,
  //         ...(search && {
  //           where: { area_name: { [Op.iLike]: `%${search}%` } },
  //         }),
  //         return: false,
  //       },
  //       {
  //         model: Room,
  //         as: "room",
  //         required: false,
  //         ...(search && {
  //           where: { room_name: { [Op.iLike]: `%${search}%` } },
  //         }),
  //         return: false,
  //       },
  //       {
  //         model: AreaType,
  //         as: "areaType",
  //         attributes: ["area_type_id", "type_name"],
  //         required: !!filters.area_type,
  //         where: {
  //           ...(filters.area_type && { id_short: filters.area_type }),
  //           ...(search && { type_name: { [Op.iLike]: `%${search}%` } }),
  //         },
  //         return: false,
  //       },
  //       {
  //         model: AreaCategory,
  //         as: "areaCategory",
  //         attributes: ["category_id", "category_name"],
  //         required: false,
  //         ...(search && {
  //           where: { category_name: { [Op.iLike]: `%${search}%` } },
  //         }),
  //         return: false,
  //       },
  //     ];

  //     // Remove empty where from includes
  //     include.forEach((inc) => {
  //       if (inc.where && Object.keys(inc.where).length === 0) {
  //         delete inc.where;
  //       }
  //     });

  //     const { rows, count } = await this.repository.findAndCountAll({
  //       where: whereClause,
  //       offset: skip,
  //       limit: take,
  //       distinct: true,
  //       order: [["area_name", sortOrder]],
  //       include,
  //     });

  //     return new PaginatedDataResponseDto(
  //       rows,
  //       true,
  //       "Areas retrieved successfully",
  //       count,
  //       take,
  //       take,
  //       page
  //     );
  //   } catch (error) {
  //     this.logger.error(`Error finding areas: ${error.message}`);
  //     if (error instanceof NotFoundException) throw error;
  //     throw new UnauthorizedException(getErrorMessage(error));
  //   }
  // }

  async findAll(params: AreaQueryDto): Promise<DataResponseDto> {
    try {
      const { take, skip, order, search, page } = params;

      const whereClause: any = {};

      if (search) {
        const orConditions: any[] = [
          { area_name: { [Op.iLike]: `%${search}%` } },
          { "$room.room_name$": { [Op.iLike]: `%${search}%` } },
          { "$areaType.type_name$": { [Op.iLike]: `%${search}%` } },
          { "$areaCategory.category_name$": { [Op.iLike]: `%${search}%` } },
          { "$parentArea.area_name$": { [Op.iLike]: `%${search}%` } },
        ];

        if (!isNaN(Number(search))) {
          orConditions.push({ area_level: Number(search) });
        }

        // If search is a UUID, also search by parent_area ID
        if (
          typeof search === "string" &&
          /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
            search
          )
        ) {
          orConditions.push({ parent_area: search });
        }

        whereClause[Op.or] = orConditions;
      }

      const sortOrder =
        order && ["ASC", "DESC"].includes(order.toUpperCase())
          ? order.toUpperCase()
          : "DESC";

      const include = [
        {
          model: Area,
          as: "parentArea",
          required: false,
        },
        {
          model: Room,
          as: "room",
          required: false,
        },
        {
          model: AreaType,
          as: "areaType",
          attributes: ["area_type_id", "type_name"],
          required: false,
        },
        {
          model: AreaCategory,
          as: "areaCategory",
          attributes: ["category_id", "category_name"],
          required: false,
        },
      ];

      const { rows, count } = await this.repository.findAndCountAll({
        where: whereClause,
        offset: skip,
        limit: take,
        distinct: true,
        order: [
          ["area_level", "ASC"],
          ["area_name", sortOrder],
        ],
        include,
        subQuery: false,
      });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Areas retrieved successfully",
        count,
        take,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error finding areas: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string): Promise<DataResponseDto> {
    try {
      const area = await this.repository.findOne({
        where: { area_id: id },
        include: [
          {
            model: Room,
            as: "room",
            required: false,
          },
        ],
      });
      if (!area) {
        throw new NotFoundException(`area with ID ${id} not found`);
      }
      return new DataResponseDto(area, true, "area fetched successfully");
    } catch (error) {
      this.logger.error(`Error fetching area: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateAreaDto): Promise<DataResponseDto> {
    try {
      const area = await this.repository.findByPk(id, {
        include: [{ model: Room, as: "room" }],
      });
      if (!area) {
        throw new NotFoundException(`area not found`);
      }

      // Create update data object
      const updateData = { ...updateDto };
      
      // If area_image is not provided in the update payload, set it to null
      // This ensures that when the frontend doesn't send area_image, the existing image is removed
      if (!('area_image' in updateDto)) {
        updateData.area_image = null;
      }

      await area.update(updateData);

      return new DataResponseDto(area, true, "area updated successfully");
    } catch (error) {
      this.logger.error(`Error updating area: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getAreaTree(): Promise<DataResponseDto> {
    try {
      const areas = await this.repository.findAll({
        include: [
          {
            model: Room,
            attributes: ["room_name"],
          },
        ],
        order: [["created_date", "ASC"]],
        raw: true,
        nest: true,
      });

      // Build a map for quick lookup
      const areaMap = new Map();
      areas.forEach((area) =>
        areaMap.set(area.area_id, { ...area, childAreas: [] })
      );

      // Build the tree
      const tree = [];
      areaMap.forEach((area) => {
        if (area.parent_area) {
          const parent = areaMap.get(area.parent_area);
          if (parent) {
            parent.childAreas.push(area);
          }
        } else {
          tree.push(area);
        }
      });

      return new DataResponseDto(tree, true, "Area tree fetched successfully");
    } catch (error) {
      this.logger.error(`Error fetching area tree: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getAreasByRoomAllocation(
    roomAllocate: boolean,
    params: AreaQueryDto
  ): Promise<DataResponseDto> {
    try {
      const { take, skip, order, search, page } = params;

      const whereClause: any = {};

      // Set roomAllocate filter
      whereClause.roomAllocate = roomAllocate;

      if (search) {
        const orConditions: any[] = [
          { area_name: { [Op.iLike]: `%${search}%` } },
          { "$room.room_name$": { [Op.iLike]: `%${search}%` } },
          { "$areaType.type_name$": { [Op.iLike]: `%${search}%` } },
          { "$areaCategory.category_name$": { [Op.iLike]: `%${search}%` } },
          { "$parentArea.area_name$": { [Op.iLike]: `%${search}%` } },
        ];

        if (!isNaN(Number(search))) {
          orConditions.push({ area_level: Number(search) });
        }

        if (
          typeof search === "string" &&
          /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
            search
          )
        ) {
          orConditions.push({ parent_area: search });
        }

        whereClause[Op.or] = orConditions;
      }

      const sortOrder =
        order && ["ASC", "DESC"].includes(order.toUpperCase())
          ? order.toUpperCase()
          : "DESC";

      const include = [
        {
          model: Area,
          as: "parentArea",
          required: false,
        },
        {
          model: Room,
          as: "room",
          required: false,
        },
        {
          model: AreaType,
          as: "areaType",
          attributes: ["area_type_id", "type_name"],
          required: false,
        },
        {
          model: AreaCategory,
          as: "areaCategory",
          attributes: ["category_id", "category_name"],
          required: false,
        },
      ];

      const { rows, count } = await this.repository.findAndCountAll({
        where: whereClause,
        offset: skip,
        limit: take,
        distinct: true,
        order: [
          ["area_level", "ASC"],
          ["area_name", sortOrder],
        ],
        include,
        subQuery: false,
      });

      const allocationStatus = roomAllocate ? "allocated" : "not allocated";
      return new PaginatedDataResponseDto(
        rows,
        true,
        `Areas with room ${allocationStatus} retrieved successfully`,
        count,
        take,
        take,
        page
      );
    } catch (error) {
      this.logger.error(
        `Error finding areas by room allocation: ${error.message}`
      );
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  private async generatePath(
    parentAreaId: string | null,
    currentAreaName: string
  ): Promise<string> {
    if (!parentAreaId) {
      // This is a root level area (organization level)
      return currentAreaName;
    }

    try {
      // Find the parent area with its path
      const parentArea = await this.repository.findOne({
        where: { area_id: parentAreaId },
        attributes: ["area_name", "path"],
      });

      if (!parentArea) {
        throw new NotFoundException("Parent area not found");
      }

      // Build the path by combining parent's path with current area name
      return `${parentArea.path} > ${currentAreaName}`;
    } catch (error) {
      this.logger.error(`Error generating path: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string): Promise<DataResponseDto> {
    try {
      const area = await this.repository.findByPk(id);
      if (!area) {
        throw new NotFoundException(`area with ID ${id} not found`);
      }
      await area.destroy();
      return new DataResponseDto(null, true, "area deleted successfully");
    } catch (error) {
      this.logger.error(`Error deleting area: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
