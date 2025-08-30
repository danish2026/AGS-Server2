import { Injectable, NotFoundException, BadRequestException, Inject } from "@nestjs/common";
import { AssetPartRequest } from "./asset_part_request.entity";
import { CreateAssetPartRequestDto } from "./dto/asset_part_request_create.dto";
import { UpdateAssetPartRequestDto } from "./dto/asset_part_request_update.dto";
import { AssetPartRequestPaginationDto } from "./dto/asset_part_request_pagination.dto";
import { Op } from "sequelize";
import { AssetUsedCount } from "../ASSET_USED_COUNT/asset_used_count.entity";
import { AssetUsedCountService } from "../ASSET_USED_COUNT/asset_used_count.service";

@Injectable()
export class AssetPartRequestService {
  constructor(
    @Inject("AssetPartRequestRepository")
    private readonly assetPartRequestModel: typeof AssetPartRequest,
    @Inject("AssetUsedCountRepository")
    private readonly assetUsedCountModel: typeof AssetUsedCount,
    private readonly assetUsedCountService: AssetUsedCountService
  ) {}

  async create(createDto: CreateAssetPartRequestDto) {
    // Validate that used_count doesn't exceed count
    if (createDto.used_count > createDto.count) {
      throw new BadRequestException("Used count cannot exceed the requested count");
    }

    const request = await this.assetPartRequestModel.create({
      ...createDto,
      required_by_date: new Date(createDto.required_by_date),
    });

    // Create asset used count record if used_count is provided
    if (createDto.used_count && createDto.used_count > 0) {
      await this.assetUsedCountService.create({
        request_id: request.request_id,
        used_count: createDto.used_count,
        count_type: "Part",
        last_used_date: new Date().toISOString(),
        usage_notes: `Initial usage from asset part request: ${createDto.reason}`,
        status: "Active"
      });
    }

    return await this.findOne(request.request_id);
  }

  async findAll(paginationDto: AssetPartRequestPaginationDto) {
    const {
      page = 1,
      take = 10,
      search,
      request_type,
      status,
      asset_id,
      part_id,
      reported_by,
      approved_by,
    } = paginationDto;

    const offset = (page - 1) * take;
    const where: any = {};

    if (search) {
      where.reason = { [Op.iLike]: `%${search}%` };
    }

    if (request_type) {
      where.request_type = request_type;
    }

    if (status) {
      where.status = status;
    }

    if (asset_id) {
      where.asset_id = asset_id;
    }

    if (part_id) {
      where.part_id = part_id;
    }

    if (reported_by) {
      where.reported_by = reported_by;
    }

    if (approved_by) {
      where.approved_by = approved_by;
    }

    const { count, rows } = await this.assetPartRequestModel.findAndCountAll({
      where,
      include: [
        {
          model: require("../ASSETS/assets.entity").Assets,
          as: "asset",
          attributes: ["asset_id", "name", "asset_code"],
        },
        {
          model: require("../ASSET_PARTS/asset_parts.entity").AssetParts,
          as: "part",
          attributes: ["part_id", "part_name", "part_code"],
        },
        {
          model: require("../../EMPLOYEES/employees.entity").Employees,
          as: "reported_employee",
          attributes: ["employee_id", "first_name", "last_name", "email"],
        },
        {
          model: require("../../EMPLOYEES/employees.entity").Employees,
          as: "approved_employee",
          attributes: ["employee_id", "first_name", "last_name", "email"],
        },
      ],
      attributes: { exclude: ["created_at", "updated_at"] },
      limit: take,
      offset,
      order: [["created_at", "DESC"]],
    });

    return {
      data: rows,
      meta: {
        total: count,
        page,
        limit: take,
        totalPages: Math.ceil(count / take),
      },
    };
  }

  async findOne(id: string) {
    const request = await this.assetPartRequestModel.findByPk(id, {
      include: [
        {
          model: require("../ASSETS/assets.entity").Assets,
          as: "asset",
          attributes: ["asset_id", "name", "asset_code"],
        },
        {
          model: require("../ASSET_PARTS/asset_parts.entity").AssetParts,
          as: "part",
          attributes: ["part_id", "part_name", "part_code"],
        },
        {
          model: require("../../EMPLOYEES/employees.entity").Employees,
          as: "reported_employee",
          attributes: ["employee_id", "first_name", "last_name", "email"],
        },
        {
          model: require("../../EMPLOYEES/employees.entity").Employees,
          as: "approved_employee",
          attributes: ["employee_id", "first_name", "last_name", "email"],
        },
      ],
      attributes: { exclude: ["created_at", "updated_at"] },
    });

    if (!request) {
      throw new NotFoundException("Asset part request not found");
    }

    return request;
  }

  async update(id: string, updateDto: UpdateAssetPartRequestDto) {
    const request = await this.findOne(id);

    const updateData: any = { ...updateDto };

    // Validate that used_count doesn't exceed count
    if (updateDto.used_count !== undefined) {
      const maxCount = updateDto.count !== undefined ? updateDto.count : request.count;
      if (updateDto.used_count > maxCount) {
        throw new BadRequestException("Used count cannot exceed the requested count");
      }
    }

    if (updateDto.required_by_date) {
      updateData.required_by_date = new Date(updateDto.required_by_date);
    }

    if (updateDto.status === "Approved" && !request.approved_by) {
      updateData.approved_at = new Date();
    }

    await request.update(updateData);

    // Update or create asset used count record if used_count is provided
    if (updateDto.used_count !== undefined && updateDto.used_count > 0) {
      // Check if a used count record already exists for this request
      const existingUsedCount = await this.assetUsedCountModel.findOne({
        where: { request_id: id }
      });

      if (existingUsedCount) {
        // Update existing record
        await existingUsedCount.update({
          used_count: updateDto.used_count,
          last_used_date: new Date(),
          usage_notes: `Updated usage from asset part request: ${updateDto.reason || request.reason}`
        });
      } else {
        // Create new record
        await this.assetUsedCountService.create({
          request_id: id,
          used_count: updateDto.used_count,
          count_type: "Part",
          last_used_date: new Date().toISOString(),
          usage_notes: `Usage from asset part request: ${updateDto.reason || request.reason}`,
          status: "Active"
        });
      }
    }

    return await this.findOne(id);
  }

  async remove(id: string) {
    const request = await this.findOne(id);
    await request.destroy();
    return { message: "Asset part request deleted successfully" };
  }

  async findByAssetId(assetId: string, paginationDto: AssetPartRequestPaginationDto) {
    const { page = 1, take = 10 } = paginationDto;
    const offset = (page - 1) * take;

    const { count, rows } = await this.assetPartRequestModel.findAndCountAll({
      where: { asset_id: assetId },
      include: [
        {
          model: require("../ASSET_PARTS/asset_parts.entity").AssetParts,
          as: "part",
          attributes: ["part_id", "part_name", "part_code"],
        },
        {
          model: require("../../EMPLOYEES/employees.entity").Employees,
          as: "reported_employee",
          attributes: ["employee_id", "first_name", "last_name", "email"],
        },
        {
          model: require("../../EMPLOYEES/employees.entity").Employees,
          as: "approved_employee",
          attributes: ["employee_id", "first_name", "last_name", "email"],
        },
      ],
      attributes: { exclude: ["created_at", "updated_at"] },
      limit: take,
      offset,
      order: [["created_at", "DESC"]],
    });

    return {
      data: rows,
      meta: {
        total: count,
        page,
        limit: take,
        totalPages: Math.ceil(count / take),
      },
    };
  }

  async approveRequest(id: string, approvedBy: string, approvalNotes?: string) {
    const request = await this.findOne(id);

    if (request.status !== "Pending") {
      throw new BadRequestException("Request is not in pending status");
    }

    await request.update({
      status: "Approved",
      approved_by: approvedBy,
      approved_at: new Date(),
      approval_notes: approvalNotes,
    });

    return await this.findOne(id);
  }

  async rejectRequest(id: string, approvedBy: string, approvalNotes?: string) {
    const request = await this.findOne(id);

    if (request.status !== "Pending") {
      throw new BadRequestException("Request is not in pending status");
    }

    await request.update({
      status: "Rejected",
      approved_by: approvedBy,
      approved_at: new Date(),
      approval_notes: approvalNotes,
    });

    return await this.findOne(id);
  }

  async getUsedCount(id: string) {
    const request = await this.findOne(id);
    
    // Get the used count record for this request
    const usedCountRecord = await this.assetUsedCountModel.findOne({
      where: { request_id: id },
      include: [
        {
          model: AssetPartRequest,
          as: "request",
          attributes: ["request_id", "request_type", "status", "reason"],
        },
      ],
      attributes: { exclude: ["created_at", "updated_at"] },
    });

    return {
      request: {
        request_id: request.request_id,
        asset_id: request.asset_id,
        part_id: request.part_id,
        count: request.count,
        used_count: request.used_count,
        request_type: request.request_type,
        reason: request.reason,
        status: request.status,
      },
      used_count_record: usedCountRecord,
      has_used_count_record: !!usedCountRecord
    };
  }

  async updateUsedCount(id: string, usedCount: number, usageNotes?: string) {
    const request = await this.findOne(id);

    // Validate that used_count doesn't exceed count
    if (usedCount > request.count) {
      throw new BadRequestException("Used count cannot exceed the requested count");
    }

    // Update the request's used_count
    await request.update({ used_count: usedCount });

    // Check if a used count record already exists for this request
    const existingUsedCount = await this.assetUsedCountModel.findOne({
      where: { request_id: id }
    });

    if (existingUsedCount) {
      // Update existing record
      await existingUsedCount.update({
        used_count: usedCount,
        last_used_date: new Date(),
        usage_notes: usageNotes || `Updated usage from asset part request: ${request.reason}`
      });
    } else {
      // Create new record
      await this.assetUsedCountService.create({
        request_id: id,
        used_count: usedCount,
        count_type: "Part",
        last_used_date: new Date().toISOString(),
        usage_notes: usageNotes || `Usage from asset part request: ${request.reason}`,
        status: "Active"
      });
    }

    return await this.getUsedCount(id);
  }

  async getUsedCountsByPart(partId: string) {
    // Get all requests for this part
    const requests = await this.assetPartRequestModel.findAll({
      where: { part_id: partId },
      include: [
        {
          model: require("../ASSETS/assets.entity").Assets,
          as: "asset",
          attributes: ["asset_id", "name", "asset_code"],
        },
        {
          model: require("../../EMPLOYEES/employees.entity").Employees,
          as: "reported_employee",
          attributes: ["employee_id", "first_name", "last_name", "email"],
        },
      ],
      attributes: { exclude: ["created_at", "updated_at"] },
    });

    // Get all used count records for this part
    const usedCountRecords = await this.assetUsedCountModel.findAll({
      include: [
        {
          model: AssetPartRequest,
          as: "request",
          where: { part_id: partId },
          attributes: ["request_id", "request_type", "status", "reason"],
        },
      ],
      attributes: { exclude: ["created_at", "updated_at"] },
      order: [["last_used_date", "DESC"]],
    });

    // Calculate total used count
    const totalUsedCount = usedCountRecords.reduce((sum, record) => sum + (record.used_count || 0), 0);

    return {
      part_id: partId,
      requests: requests,
      used_count_records: usedCountRecords,
      total_used_count: totalUsedCount,
      total_requests: requests.length,
      total_used_count_records: usedCountRecords.length
    };
  }
} 