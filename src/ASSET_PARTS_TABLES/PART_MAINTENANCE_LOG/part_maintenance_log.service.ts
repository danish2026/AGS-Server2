import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { PartMaintenanceLog } from "./part_maintenance_log.entity";
import { PartMaintenanceLogPaginationDto } from "./dto/part_maintenance_log_pagination.dto";
import { CreatePartMaintenanceLogDto } from "./dto/part_maintenance_log_create.dto";
import { UpdatePartMaintenanceLogDto } from "./dto/part_maintenance_log_update.dto";
import { AssetParts } from "../../ASSET/ASSET_PARTS/asset_parts.entity";
import { Assets } from "../../ASSET/ASSETS/assets.entity";
import { Users } from "../../USERS/users.entity";

@Injectable()
export class PartMaintenanceLogService {
  constructor(
    @Inject("PartMaintenanceLogRepository")
    private readonly partMaintenanceLogRepository: typeof PartMaintenanceLog
  ) {}

  async findAll(paginationDto: PartMaintenanceLogPaginationDto) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        part_id,
        checklist_id,
        maintenance_type,
        performed_by,
        status,
        performed_on_from,
        performed_on_to,
        ...filters
      } = paginationDto;

      // Build where clause for filtering
      const where: any = { ...filters };

      // Add specific filters
      if (part_id) {
        where.part_id = part_id;
      }

      if (checklist_id) {
        where.checklist_id = checklist_id;
      }

      if (maintenance_type) {
        where.maintenance_type = maintenance_type;
      }

      if (performed_by) {
        where.performed_by = performed_by;
      }

      if (status) {
        where.status = status;
      }

      // Add date range filtering
      if (performed_on_from || performed_on_to) {
        where.performed_on = {};
        if (performed_on_from) {
          where.performed_on[Op.gte] = performed_on_from;
        }
        if (performed_on_to) {
          where.performed_on[Op.lte] = performed_on_to;
        }
      }

      // Add search functionality
      if (search) {
        where[Op.or] = [
          { maintenance_type: { [Op.iLike]: `%${search}%` } },
          { status: { [Op.iLike]: `%${search}%` } },
          { remarks: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.partMaintenanceLogRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["performed_on", order]],
          include: [
            {
              model: AssetParts,
              as: "asset_parts",
              attributes: [
                "part_id",
                "part_name",
                "part_type",
                "serial_number",
                "status",
              ],
              include: [
                {
                  model: Assets,
                  as: "asset",
                  attributes: ["asset_id", "name", "status"],
                },
              ],
            },
          ],
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Part maintenance logs retrieved successfully",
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
      const log = await this.partMaintenanceLogRepository.findOne({
        where: { log_id: id },
        include: [
          {
            model: AssetParts,
            as: "asset_parts",
            attributes: [
              "part_id",
              "part_name",
              "part_type",
              "serial_number",
              "status",
            ],
            include: [
              {
                model: Assets,
                as: "asset",
                attributes: ["asset_id", "name", "status"],
              },
            ],
          },
        ],
      });

      if (!log) {
        throw new NotFoundException("Part maintenance log not found");
      }

      return new DataResponseDto(
        log,
        true,
        "Part maintenance log retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findByPartId(
    partId: string,
    paginationDto: PartMaintenanceLogPaginationDto
  ) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        checklist_id,
        maintenance_type,
        performed_by,
        status,
        performed_on_from,
        performed_on_to,
        ...filters
      } = paginationDto;

      // Build where clause for filtering
      const where: any = {
        ...filters,
        part_id: partId, // Always filter by the provided part ID
      };

      // Add specific filters
      if (checklist_id) {
        where.checklist_id = checklist_id;
      }

      if (maintenance_type) {
        where.maintenance_type = maintenance_type;
      }

      if (performed_by) {
        where.performed_by = performed_by;
      }

      if (status) {
        where.status = status;
      }

      // Add date range filtering
      if (performed_on_from || performed_on_to) {
        where.performed_on = {};
        if (performed_on_from) {
          where.performed_on[Op.gte] = performed_on_from;
        }
        if (performed_on_to) {
          where.performed_on[Op.lte] = performed_on_to;
        }
      }

      // Add search functionality
      if (search) {
        where[Op.or] = [
          { maintenance_type: { [Op.iLike]: `%${search}%` } },
          { status: { [Op.iLike]: `%${search}%` } },
          { remarks: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.partMaintenanceLogRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["performed_on", order]],
          include: [
            {
              model: AssetParts,
              as: "asset_parts",
              attributes: [
                "part_id",
                "part_name",
                "part_type",
                "serial_number",
                "status",
              ],
              include: [
                {
                  model: Assets,
                  as: "asset",
                  attributes: ["asset_id", "name", "status"],
                },
              ],
            },
          ],
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Part maintenance logs retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createDto: CreatePartMaintenanceLogDto) {
    try {
      const log = await this.partMaintenanceLogRepository.create(createDto);
      return new DataResponseDto(
        log,
        true,
        "Part maintenance log created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdatePartMaintenanceLogDto) {
    try {
      const log = await this.partMaintenanceLogRepository.findOne({
        where: { log_id: id },
      });
      if (!log) {
        throw new NotFoundException("Part maintenance log not found");
      }
      await log.update(updateDto);
      return new DataResponseDto(
        log,
        true,
        "Part maintenance log updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const log = await this.partMaintenanceLogRepository.findOne({
        where: { log_id: id },
      });
      if (!log) {
        throw new NotFoundException("Part maintenance log not found");
      }
      await log.destroy();
      return new DataResponseDto(
        null,
        true,
        "Part maintenance log deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
