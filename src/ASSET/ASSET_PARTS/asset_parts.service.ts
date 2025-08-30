import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { AssetParts } from "./asset_parts.entity";
import { AssetPartsPaginationDto } from "./dto/asset_parts_pagination.dto";
import { CreateAssetPartDto } from "./dto/asset_parts_create.dto";
import { UpdateAssetPartDto } from "./dto/asset_parts_update.dto";
import { AssetsService } from "../ASSETS/assets.service";
import { UploadService } from "../../UPLOADS/upload.service";
import { AssetPartRequest } from "../ASSET_PART_REQUEST/asset_part_request.entity";
import { AssetUsedCount } from "../ASSET_USED_COUNT/asset_used_count.entity";
import { Assets } from "../ASSETS/assets.entity";
import { AssetPartRequestStatusDto } from "./dto/asset_part_request_status.dto";
import { UpdateUsedCountDto } from "./dto/update_used_count.dto";
import { UsePartDto } from "./dto/use_part.dto";

@Injectable()
export class AssetPartsService {
  constructor(
    @Inject("AssetPartsRepository")
    private readonly assetPartsRepository: typeof AssetParts,
    @Inject("AssetPartRequestRepository")
    private readonly assetPartRequestRepository: typeof AssetPartRequest,
    @Inject("AssetUsedCountRepository")
    private readonly assetUsedCountRepository: typeof AssetUsedCount,
    private readonly assetsService: AssetsService,
    private readonly uploadService: UploadService
  ) {}

  async findAll(paginationDto: AssetPartsPaginationDto) {
    try {
      const { take, skip, order, search, page, requested_by, ...filters } = paginationDto;
      const where: any = { ...filters };
      
      if (search) {
        where[Op.or] = [
          { part_name: { [Op.iLike]: `%${search}%` } },
          { part_type: { [Op.iLike]: `%${search}%` } },
          { serial_number: { [Op.iLike]: `%${search}%` } },
          { model_number: { [Op.iLike]: `%${search}%` } },
          { manufacturer: { [Op.iLike]: `%${search}%` } },
        ];
      }

      // Build the requested_by filter condition for subqueries
      const requestedByFilter = requested_by ? `AND apr.reported_by = '${requested_by}'` : '';

      // Use SQL-based query with subqueries for calculations
      const { count: totalItems, rows: data } =
        await this.assetPartsRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          attributes: {
            include: [
              [
                // Total request count calculation with requested_by filter
                this.assetPartsRepository.sequelize.literal(`
                  CASE 
                    WHEN EXISTS (
                      SELECT 1 
                      FROM "ASSET_PART_REQUEST" apr 
                      WHERE apr.part_id = "AssetParts"."part_id"
                      ${requestedByFilter}
                      AND apr.status = 'Approved'
                    ) THEN 0
                    ELSE COALESCE(
                      (SELECT SUM(apr.count) 
                       FROM "ASSET_PART_REQUEST" apr 
                       WHERE apr.part_id = "AssetParts"."part_id"
                       ${requestedByFilter}), 
                      0
                    )
                  END
                `),
                'total_request_count'
              ],
              [
                // Total used count calculation with requested_by filter
                this.assetPartsRepository.sequelize.literal(`
                  COALESCE(
                    (SELECT SUM(auc.used_count) 
                     FROM "ASSET_USED_COUNT" auc
                     INNER JOIN "ASSET_PART_REQUEST" apr ON auc.request_id = apr.request_id
                     WHERE apr.part_id = "AssetParts"."part_id"
                     ${requestedByFilter}), 
                    0
                  )
                `),
                'total_used_count'
              ],
              [
                // Remaining count calculation - always show the actual remaining_count field
                this.assetPartsRepository.sequelize.literal(`
                  "AssetParts"."remaining_count"
                `),
                'remaining_count'
              ],
              [
                // Balance count calculation - remaining_count - total_used_count
                this.assetPartsRepository.sequelize.literal(`
                  "AssetParts"."remaining_count" - COALESCE(
                    (SELECT SUM(auc.used_count) 
                     FROM "ASSET_USED_COUNT" auc
                     INNER JOIN "ASSET_PART_REQUEST" apr ON auc.request_id = apr.request_id
                     WHERE apr.part_id = "AssetParts"."part_id"
                     ${requestedByFilter}), 
                    0
                  )
                `),
                'balance_count'
              ],
              [
                // Request status calculation - check if any request is approved
                this.assetPartsRepository.sequelize.literal(`
                  CASE 
                    WHEN EXISTS (
                      SELECT 1 
                      FROM "ASSET_PART_REQUEST" apr 
                      WHERE apr.part_id = "AssetParts"."part_id"
                      ${requestedByFilter}
                      AND apr.status = 'Approved'
                    ) THEN true
                    ELSE false
                  END
                `),
                'request_accepted'
              ]
            ]
          }
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Asset parts retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      console.log("------error", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string, requestedBy?: string) {
    try {
      // Build the requested_by filter condition for subqueries
      const requestedByFilter = requestedBy ? `AND apr.reported_by = '${requestedBy}'` : '';

      const part = await this.assetPartsRepository.findOne({
        where: { part_id: id },
        attributes: {
          include: [
            [
              // Total request count calculation with requested_by filter
              this.assetPartsRepository.sequelize.literal(`
                CASE 
                  WHEN EXISTS (
                    SELECT 1 
                    FROM "ASSET_PART_REQUEST" apr 
                    WHERE apr.part_id = "AssetParts"."part_id"
                    ${requestedByFilter}
                    AND apr.status = 'Approved'
                  ) THEN 0
                  ELSE COALESCE(
                    (SELECT SUM(apr.count) 
                     FROM "ASSET_PART_REQUEST" apr 
                     WHERE apr.part_id = "AssetParts"."part_id"
                     ${requestedByFilter}), 
                    0
                  )
                END
              `),
              'total_request_count'
            ],
            [
              // Total used count calculation with requested_by filter
              this.assetPartsRepository.sequelize.literal(`
                COALESCE(
                  (SELECT SUM(auc.used_count) 
                   FROM "ASSET_USED_COUNT" auc
                   INNER JOIN "ASSET_PART_REQUEST" apr ON auc.request_id = apr.request_id
                   WHERE apr.part_id = "AssetParts"."part_id"
                   ${requestedByFilter}), 
                  0
                )
              `),
              'total_used_count'
            ],
            [
              // Remaining count calculation - always show the actual remaining_count field
              this.assetPartsRepository.sequelize.literal(`
                "AssetParts"."remaining_count"
              `),
              'remaining_count'
            ],
            [
              // Balance count calculation - remaining_count - total_used_count
              this.assetPartsRepository.sequelize.literal(`
                "AssetParts"."remaining_count" - COALESCE(
                  (SELECT SUM(auc.used_count) 
                   FROM "ASSET_USED_COUNT" auc
                   INNER JOIN "ASSET_PART_REQUEST" apr ON auc.request_id = apr.request_id
                   WHERE apr.part_id = "AssetParts"."part_id"
                   ${requestedByFilter}), 
                  0
                )
              `),
              'balance_count'
            ],
            [
              // Request status calculation - check if any request is approved
              this.assetPartsRepository.sequelize.literal(`
                CASE 
                  WHEN EXISTS (
                    SELECT 1 
                    FROM "ASSET_PART_REQUEST" apr 
                    WHERE apr.part_id = "AssetParts"."part_id"
                    ${requestedByFilter}
                    AND apr.status = 'Approved'
                  ) THEN true
                  ELSE false
                END
              `),
              'request_accepted'
            ]
          ]
        }
      });

      if (!part) {
        throw new NotFoundException("Asset part not found");
      }

      return new DataResponseDto(
        part,
        true,
        "Asset part retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createDto: CreateAssetPartDto) {
    try {
      // Check if asset exists
      const assetResult = await this.assetsService.findOne(createDto.asset_id);
      if (!assetResult.status) {
        throw new NotFoundException(
          "Asset with the given asset_id does not exist"
        );
      }
      // Convert date strings to Date objects if necessary
      const payload: any = { ...createDto };
      if (payload.purchase_date && typeof payload.purchase_date === "string") {
        payload.purchase_date = new Date(payload.purchase_date);
      }
      if (
        payload.start_operation_date &&
        typeof payload.start_operation_date === "string"
      ) {
        payload.start_operation_date = new Date(payload.start_operation_date);
      }
      const part = await this.assetPartsRepository.create(payload);
      return new DataResponseDto(part, true, "Asset part created successfully");
    } catch (error) {
      console.log("------error", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateAssetPartDto) {
    try {
      const part = await this.assetPartsRepository.findOne({
        where: { part_id: id },
      });
      if (!part) {
        throw new NotFoundException("Asset part not found");
      }
      // Convert date strings to Date objects if necessary
      const payload: any = { ...updateDto };
      if (payload.purchase_date && typeof payload.purchase_date === "string") {
        payload.purchase_date = new Date(payload.purchase_date);
      }
      if (
        payload.start_operation_date &&
        typeof payload.start_operation_date === "string"
      ) {
        payload.start_operation_date = new Date(payload.start_operation_date);
      }
      await part.update(payload);
      return new DataResponseDto(part, true, "Asset part updated successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const part = await this.assetPartsRepository.findOne({
        where: { part_id: id },
      });
      if (!part) {
        throw new NotFoundException("Asset part not found");
      }
      await part.destroy();
      return new DataResponseDto(null, true, "Asset part deleted successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findByAssetId(assetId: string, paginationDto: AssetPartsPaginationDto) {
    try {
      // Check if asset exists
      const assetResult = await this.assetsService.findOne(assetId);
      if (!assetResult.status) {
        throw new NotFoundException(
          "Asset with the given asset_id does not exist"
        );
      }

      const { take, skip, order, search, page, requested_by, ...filters } = paginationDto;
      const where: any = {
        ...filters,
        asset_id: assetId, // Always filter by the provided asset ID
      };

      if (search) {
        where[Op.or] = [
          { part_name: { [Op.iLike]: `%${search}%` } },
          { part_type: { [Op.iLike]: `%${search}%` } },
          { serial_number: { [Op.iLike]: `%${search}%` } },
          { model_number: { [Op.iLike]: `%${search}%` } },
          { manufacturer: { [Op.iLike]: `%${search}%` } },
        ];
      }

      // Build the requested_by filter condition for subqueries
      const requestedByFilter = requested_by ? `AND apr.reported_by = '${requested_by}'` : '';

      const { count: totalItems, rows: data } =
        await this.assetPartsRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          attributes: {
            include: [
              [
                // Total request count calculation with requested_by filter
                this.assetPartsRepository.sequelize.literal(`
                  CASE 
                    WHEN EXISTS (
                      SELECT 1 
                      FROM "ASSET_PART_REQUEST" apr 
                      WHERE apr.part_id = "AssetParts"."part_id"
                      ${requestedByFilter}
                      AND apr.status = 'Approved'
                    ) THEN 0
                    ELSE COALESCE(
                      (SELECT SUM(apr.count) 
                       FROM "ASSET_PART_REQUEST" apr 
                       WHERE apr.part_id = "AssetParts"."part_id"
                       ${requestedByFilter}), 
                      0
                    )
                  END
                `),
                'total_request_count'
              ],
              [
                // Total used count calculation with requested_by filter
                this.assetPartsRepository.sequelize.literal(`
                  COALESCE(
                    (SELECT SUM(auc.used_count) 
                     FROM "ASSET_USED_COUNT" auc
                     INNER JOIN "ASSET_PART_REQUEST" apr ON auc.request_id = apr.request_id
                     WHERE apr.part_id = "AssetParts"."part_id"
                     ${requestedByFilter}), 
                    0
                  )
                `),
                'total_used_count'
              ],
              [
                // Remaining count calculation - use the actual remaining_count field
                this.assetPartsRepository.sequelize.literal(`
                  "AssetParts"."remaining_count"
                `),
                'remaining_count'
              ],
              [
                // Balance count calculation - remaining_count - total_used_count
                this.assetPartsRepository.sequelize.literal(`
                  "AssetParts"."remaining_count" - COALESCE(
                    (SELECT SUM(auc.used_count) 
                     FROM "ASSET_USED_COUNT" auc
                     INNER JOIN "ASSET_PART_REQUEST" apr ON auc.request_id = apr.request_id
                     WHERE apr.part_id = "AssetParts"."part_id"
                     ${requestedByFilter}), 
                    0
                  )
                `),
                'balance_count'
              ],
              [
                // Request status calculation - check if any request is approved
                this.assetPartsRepository.sequelize.literal(`
                  CASE 
                    WHEN EXISTS (
                      SELECT 1 
                      FROM "ASSET_PART_REQUEST" apr 
                      WHERE apr.part_id = "AssetParts"."part_id"
                      ${requestedByFilter}
                      AND apr.status = 'Approved'
                    ) THEN true
                    ELSE false
                  END
                `),
                'request_accepted'
              ]
            ]
          }
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Asset parts retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async uploadImage(id: string, file: Express.Multer.File): Promise<DataResponseDto> {
    try {
      const part = await this.assetPartsRepository.findOne({
        where: { part_id: id },
      });
      
      if (!part) {
        throw new NotFoundException("Asset part not found");
      }

      // Upload the image using the upload service
      const uploadResult = await this.uploadService.uploadImage(file);
      
      if (!uploadResult.status) {
        throw new UnauthorizedException("Failed to upload image");
      }

      // Update the asset part with the new image URL
      await part.update({ image_url: uploadResult.data });

      return new DataResponseDto(
        { image_url: uploadResult.data },
        true,
        "Image uploaded successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async removeImage(id: string): Promise<DataResponseDto> {
    try {
      const part = await this.assetPartsRepository.findOne({
        where: { part_id: id },
      });
      
      if (!part) {
        throw new NotFoundException("Asset part not found");
      }

      if (!part.image_url) {
        throw new NotFoundException("No image found for this asset part");
      }

      // Extract the S3 key from the URL
      const urlParts = part.image_url.split('/');
      const s3Key = urlParts.slice(-2).join('/'); // Get the last two parts (ags/filename)

      // Delete the image from S3
      await this.uploadService.deleteFromS3(s3Key);

      // Remove the image URL from the asset part
      await part.update({ image_url: null });

      return new DataResponseDto(
        null,
        true,
        "Image removed successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async updateRequestStatus(requestStatusDto: AssetPartRequestStatusDto): Promise<DataResponseDto> {
    try {
      const { request_id, is_accepted, notes, updated_by } = requestStatusDto;

      // Find the part request
      const partRequest = await this.assetPartRequestRepository.findByPk(request_id, {
        include: [
          {
            model: AssetParts,
            as: "part",
            attributes: ["part_id", "part_code", "part_name", "count", "used_count", "remaining_count"],
          },
        ],
      });

      if (!partRequest) {
        throw new NotFoundException("Asset part request not found");
      }

      // Check if request is already processed
      if (partRequest.status !== "Pending") {
        throw new BadRequestException("Request is already processed and cannot be updated");
      }

      // Update the request status
      const updateData: any = {
        status: is_accepted ? "Approved" : "Rejected",
        approved_by: updated_by,
        approved_at: new Date(),
        approval_notes: notes,
      };

      await partRequest.update(updateData);

      // If request is accepted, update the part counts
      if (is_accepted) {
        const part = partRequest.part;
        if (part) {
          const requestedCount = partRequest.count;
          
          // Update the part - set remaining_count to requested count
          // This represents the total available parts after approval
          await part.update({
            remaining_count: requestedCount,
            used_count: 0, // Reset used count when request is approved
            balance_count: requestedCount, // balance_count = remaining_count - used_count (10 - 0 = 10)
          });

          // Create a used count record to track the allocation
          await this.assetUsedCountRepository.create({
            request_id: request_id,
            used_count: 0, // Initially 0, will be updated as parts are used
            count_type: "Part",
            last_used_date: new Date(),
            usage_notes: `Parts allocated from request ${request_id}. Requested: ${requestedCount}`,
            status: "Active",
          });
        }
      }

      // Get updated request with all related data
      const updatedRequest = await this.assetPartRequestRepository.findByPk(request_id, {
        include: [
          {
            model: AssetParts,
            as: "part",
            attributes: ["part_id", "part_code", "part_name", "count", "used_count", "remaining_count"],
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
      });

      return new DataResponseDto(
        updatedRequest,
        true,
        `Request ${is_accepted ? 'approved' : 'rejected'} successfully`
      );
    } catch (error) {
      console.error("Error updating request status:", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async updateUsedCount(updateUsedCountDto: UpdateUsedCountDto): Promise<DataResponseDto> {
    try {
      const { part_id, update_all = false, recalculate_from_used_count = true } = updateUsedCountDto;

      if (!update_all && !part_id) {
        throw new BadRequestException("Either part_id or update_all must be provided");
      }

      let partsToUpdate: AssetParts[] = [];

      if (update_all) {
        // Get all asset parts
        partsToUpdate = await this.assetPartsRepository.findAll();
      } else if (part_id) {
        // Get specific part
        const part = await this.assetPartsRepository.findByPk(part_id);
        if (!part) {
          throw new NotFoundException("Asset part not found");
        }
        partsToUpdate = [part];
      }

      const updatedParts = [];
      const errors = [];

      for (const part of partsToUpdate) {
        try {
          if (recalculate_from_used_count) {
            // Calculate total used count from ASSET_USED_COUNT table
            const usedCountRecords = await this.assetUsedCountRepository.findAll({
              include: [
                {
                  model: AssetPartRequest,
                  as: "request",
                  where: { part_id: part.part_id },
                  attributes: []
                }
              ]
            });

            const totalUsedCount = usedCountRecords.reduce((sum, record) => sum + (record.used_count || 0), 0);

            // Update the part's used_count and balance_count
            const newBalanceCount = part.remaining_count - totalUsedCount;
            await part.update({
              used_count: totalUsedCount,
              balance_count: newBalanceCount
            });

            updatedParts.push({
              part_id: part.part_id,
              part_code: part.part_code,
              part_name: part.part_name,
              old_used_count: part.used_count,
              new_used_count: totalUsedCount || 0,
              old_balance_count: part.balance_count,
              new_balance_count: newBalanceCount,
              updated_at: new Date()
            });
          }
        } catch (error) {
          errors.push({
            part_id: part.part_id,
            error: error.message
          });
        }
      }

      const result = {
        updated_parts: updatedParts,
        total_updated: updatedParts.length,
        errors: errors,
        summary: {
          success_count: updatedParts.length,
          error_count: errors.length,
          total_parts_processed: partsToUpdate.length
        }
      };

      return new DataResponseDto(
        result,
        true,
        `Used count updated successfully for ${updatedParts.length} parts`
      );
    } catch (error) {
      console.error("Error updating used count:", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async recalculateUsedCountForAllParts(): Promise<DataResponseDto> {
    try {
      // Get all asset parts
      const allParts = await this.assetPartsRepository.findAll();
      
      const results = [];
      const errors = [];

      for (const part of allParts) {
        try {
          // Calculate total used count from ASSET_USED_COUNT table for this part
          const usedCountRecords = await this.assetUsedCountRepository.findAll({
            include: [
              {
                model: AssetPartRequest,
                as: "request",
                where: { part_id: part.part_id },
                attributes: []
              }
            ]
          });

          const totalUsedCount = usedCountRecords.reduce((sum, record) => sum + (record.used_count || 0), 0);

          const oldUsedCount = part.used_count;
          const newUsedCount = totalUsedCount;

          // Update the part's used_count and balance_count
          const newBalanceCount = part.remaining_count - newUsedCount;
          await part.update({
            used_count: newUsedCount,
            balance_count: newBalanceCount
          });

          results.push({
            part_id: part.part_id,
            part_code: part.part_code,
            part_name: part.part_name,
            old_used_count: oldUsedCount,
            new_used_count: newUsedCount,
            old_balance_count: part.balance_count,
            new_balance_count: newBalanceCount,
            difference: newUsedCount - oldUsedCount
          });
        } catch (error) {
          errors.push({
            part_id: part.part_id,
            error: error.message
          });
        }
      }

      const result = {
        updated_parts: results,
        errors: errors,
        summary: {
          total_parts: allParts.length,
          successful_updates: results.length,
          failed_updates: errors.length,
          average_used_count: results.length > 0 
            ? results.reduce((sum, part) => sum + part.new_used_count, 0) / results.length 
            : 0
        }
      };

      return new DataResponseDto(
        result,
        true,
        `Used count recalculated for ${results.length} parts successfully`
      );
    } catch (error) {
      console.error("Error recalculating used count:", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async usePart(usePartDto: UsePartDto): Promise<DataResponseDto> {
    try {
      const { part_id, quantity, request_id, usage_notes, used_by } = usePartDto;

      // Get the asset part
      const part = await this.assetPartsRepository.findByPk(part_id);
      if (!part) {
        throw new NotFoundException("Asset part not found");
      }

      // Check if there are enough parts available (balance_count should be remaining_count - used_count)
      const currentBalance = part.remaining_count - part.used_count;
      if (currentBalance < quantity) {
        throw new BadRequestException(
          `Not enough parts available. Balance: ${currentBalance}, Requested: ${quantity}`
        );
      }

      // Create used count record
      const usedCountRecord = await this.assetUsedCountRepository.create({
        request_id: request_id,
        used_count: quantity,
        count_type: "Part",
        last_used_date: new Date(),
        usage_notes: usage_notes || `Parts used by employee ${used_by}`,
        status: "Active",
      });

      // Update the part's counts
      const newUsedCount = part.used_count + quantity;
      const newBalanceCount = part.remaining_count - newUsedCount;

      await part.update({
        used_count: newUsedCount,
        balance_count: newBalanceCount,
      });

      // Get updated part with all related data
      const updatedPart = await this.assetPartsRepository.findByPk(part_id, {
        include: [
          {
            model: Assets,
            as: "asset",
            attributes: ["asset_id", "asset_code", "name"],
          },
        ],
      });

      const result = {
        part: updatedPart,
        used_count_record: usedCountRecord,
        usage_summary: {
          part_id: part_id,
          quantity_used: quantity,
          previous_remaining: part.remaining_count,
          new_remaining: part.remaining_count, // remaining_count stays the same
          previous_used: part.used_count,
          new_used: newUsedCount,
          new_balance: newBalanceCount,
          used_by: used_by,
          used_at: new Date(),
        },
      };

      return new DataResponseDto(
        result,
        true,
        `Successfully used ${quantity} parts. Balance: ${newBalanceCount}`
      );
    } catch (error) {
      console.error("Error using part:", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getPartUsageHistory(partId: string, query: any = {}) {
    try {
      const { take = 50, skip = 0, order = "DESC", page = 1 } = query;

      // Verify part exists
      const part = await this.assetPartsRepository.findByPk(partId);
      if (!part) {
        throw new NotFoundException("Asset part not found");
      }

      // Get usage history from ASSET_USED_COUNT table
      const { count, rows: usageRecords } = await this.assetUsedCountRepository.findAndCountAll({
        include: [
          {
            model: AssetPartRequest,
            as: "request",
            where: { part_id: partId },
            attributes: ["request_id", "request_type", "status", "reason"],
          },
        ],
        limit: take,
        offset: skip,
        order: [["last_used_date", order]],
      });

      const usageHistory = usageRecords.map(record => ({
        used_count_id: record.used_count_id,
        used_count: record.used_count,
        count_type: record.count_type,
        last_used_date: record.last_used_date,
        usage_notes: record.usage_notes,
        status: record.status,
        request: record.request,
      }));

      return new PaginatedDataResponseDto(
        usageHistory,
        true,
        "Part usage history retrieved successfully",
        count,
        usageHistory.length,
        take,
        page
      );
    } catch (error) {
      console.error("Error getting part usage history:", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
