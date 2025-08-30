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
import { PartReplacementLog } from "./part_replacement_log.entity";
import { PartReplacementLogPaginationDto } from "./dto/part_replacement_log_pagination.dto";
import { CreatePartReplacementLogDto } from "./dto/part_replacement_log_create.dto";
import { UpdatePartReplacementLogDto } from "./dto/part_replacement_log_update.dto";
import { AssetParts } from "../../ASSET/ASSET_PARTS/asset_parts.entity";
import { Users } from "../../USERS/users.entity";

@Injectable()
export class PartReplacementLogService {
  constructor(
    @Inject("PartReplacementLogRepository")
    private readonly partReplacementLogRepository: typeof PartReplacementLog
  ) {}

  async findAll(paginationDto: PartReplacementLogPaginationDto) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        part_id,
        old_serial,
        new_serial,
        replaced_by,
        replaced_on_from,
        replaced_on_to,
        reason,
        ...filters
      } = paginationDto;

      const where: any = { ...filters };

      if (part_id) where.part_id = part_id;
      if (old_serial) where.old_serial = { [Op.iLike]: `%${old_serial}%` };
      if (new_serial) where.new_serial = { [Op.iLike]: `%${new_serial}%` };
      if (replaced_by) where.replaced_by = replaced_by;
      if (reason) where.reason = { [Op.iLike]: `%${reason}%` };
      if (replaced_on_from || replaced_on_to) {
        where.replaced_on = {};
        if (replaced_on_from) where.replaced_on[Op.gte] = replaced_on_from;
        if (replaced_on_to) where.replaced_on[Op.lte] = replaced_on_to;
      }
      if (search) {
        where[Op.or] = [
          { old_serial: { [Op.iLike]: `%${search}%` } },
          { new_serial: { [Op.iLike]: `%${search}%` } },
          { reason: { [Op.iLike]: `%${search}%` } },
        ];
      }
      const { count: totalItems, rows: data } =
        await this.partReplacementLogRepository.findAndCountAll({
          where,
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
            },
            {
              model: Users,
              as: "assigned_user",
              attributes: ["user_id", "username", "email"],
            },
          ],
          limit: take,
          offset: skip,
          order: [["replaced_on", order]],
        });
      return new PaginatedDataResponseDto(
        data,
        true,
        "Part replacement logs retrieved successfully",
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
      const log = await this.partReplacementLogRepository.findOne({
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
          },
          {
            model: Users,
            as: "assigned_user",
            attributes: ["user_id", "username", "email"],
          },
        ],
      });
      if (!log) {
        throw new NotFoundException("Part replacement log not found");
      }
      return new DataResponseDto(
        log,
        true,
        "Part replacement log retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findByPartId(
    partId: string,
    paginationDto: PartReplacementLogPaginationDto
  ) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        old_serial,
        new_serial,
        replaced_by,
        replaced_on_from,
        replaced_on_to,
        reason,
        ...filters
      } = paginationDto;
      const where: any = { ...filters, part_id: partId };
      if (old_serial) where.old_serial = { [Op.iLike]: `%${old_serial}%` };
      if (new_serial) where.new_serial = { [Op.iLike]: `%${new_serial}%` };
      if (replaced_by) where.replaced_by = replaced_by;
      if (reason) where.reason = { [Op.iLike]: `%${reason}%` };
      if (replaced_on_from || replaced_on_to) {
        where.replaced_on = {};
        if (replaced_on_from) where.replaced_on[Op.gte] = replaced_on_from;
        if (replaced_on_to) where.replaced_on[Op.lte] = replaced_on_to;
      }
      if (search) {
        where[Op.or] = [
          { old_serial: { [Op.iLike]: `%${search}%` } },
          { new_serial: { [Op.iLike]: `%${search}%` } },
          { reason: { [Op.iLike]: `%${search}%` } },
        ];
      }
      const { count: totalItems, rows: data } =
        await this.partReplacementLogRepository.findAndCountAll({
          where,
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
            },
            {
              model: Users,
              as: "assigned_user",
              attributes: ["user_id", "username", "email"],
            },
          ],
          limit: take,
          offset: skip,
          order: [["replaced_on", order]],
        });
      return new PaginatedDataResponseDto(
        data,
        true,
        "Part replacement logs retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createDto: CreatePartReplacementLogDto) {
    try {
      const log = await this.partReplacementLogRepository.create(createDto);
      return new DataResponseDto(
        log,
        true,
        "Part replacement log created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdatePartReplacementLogDto) {
    try {
      const log = await this.partReplacementLogRepository.findOne({
        where: { log_id: id },
      });
      if (!log) {
        throw new NotFoundException("Part replacement log not found");
      }
      await log.update(updateDto);
      return new DataResponseDto(
        log,
        true,
        "Part replacement log updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const log = await this.partReplacementLogRepository.findOne({
        where: { log_id: id },
      });
      if (!log) {
        throw new NotFoundException("Part replacement log not found");
      }
      await log.destroy();
      return new DataResponseDto(
        null,
        true,
        "Part replacement log deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
