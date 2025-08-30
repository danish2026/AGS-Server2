import { Injectable, NotFoundException, BadRequestException, Inject } from "@nestjs/common";
import { AssetUsedCount } from "./asset_used_count.entity";
import { CreateAssetUsedCountDto } from "./dto/asset_used_count_create.dto";
import { AssetParts } from "../ASSET_PARTS/asset_parts.entity";
import { AssetPartRequest } from "../ASSET_PART_REQUEST/asset_part_request.entity";

@Injectable()
export class AssetUsedCountService {
  constructor(
    @Inject("AssetUsedCountRepository")
    private readonly assetUsedCountModel: typeof AssetUsedCount,
    @Inject("AssetPartsRepository")
    private readonly assetPartsRepository: typeof AssetParts,
    @Inject("AssetPartRequestRepository")
    private readonly assetPartRequestRepository: typeof AssetPartRequest
  ) {}

  async create(createDto: CreateAssetUsedCountDto) {
    const usedCount = await this.assetUsedCountModel.create({
      ...createDto,
      last_used_date: new Date(createDto.last_used_date),
      status: createDto.status || "Active",
    });

    // Update the corresponding asset part's used_count
    await this.updateAssetPartUsedCount(usedCount);

    return await this.findOne(usedCount.used_count_id);
  }

  private async updateAssetPartUsedCount(usedCountRecord: AssetUsedCount) {
    try {
      if (usedCountRecord.request_id) {
        // Get the request to find the part_id
        const request = await this.assetPartRequestRepository.findByPk(usedCountRecord.request_id);
        if (request && request.part_id) {
          // Get the asset part
          const assetPart = await this.assetPartsRepository.findByPk(request.part_id);
          if (assetPart) {
            // Calculate total used count for this part
            const usedCountRecords = await this.assetUsedCountModel.findAll({
              include: [
                {
                  model: AssetPartRequest,
                  as: "request",
                  where: { part_id: request.part_id },
                  attributes: []
                }
              ]
            });

            const totalUsedCount = usedCountRecords.reduce((sum, record) => sum + (record.used_count || 0), 0);

            // Update the asset part's used_count and balance_count
            const newBalanceCount = assetPart.remaining_count - totalUsedCount;
            await assetPart.update({
              used_count: totalUsedCount,
              balance_count: newBalanceCount
            });
          }
        }
      }
    } catch (error) {
      console.error("Error updating asset part used count:", error);
      // Don't throw error to avoid breaking the main operation
    }
  }

  async findOne(id: string) {
    const usedCount = await this.assetUsedCountModel.findByPk(id, {
      include: [
        {
          model: require("../ASSET_PART_REQUEST/asset_part_request.entity").AssetPartRequest,
          as: "request",
          attributes: ["request_id", "request_type", "status", "reason"],
        },
      ],
      attributes: { exclude: ["created_at", "updated_at"] },
    });

    if (!usedCount) {
      throw new NotFoundException("Asset used count record not found");
    }

    return usedCount;
  }

  async updateAssetPartUsedCountForPart(partId: string) {
    try {
      // Get the asset part
      const assetPart = await this.assetPartsRepository.findByPk(partId);
      if (!assetPart) {
        throw new NotFoundException("Asset part not found");
      }

      // Calculate total used count for this part
      const usedCountRecords = await this.assetUsedCountModel.findAll({
        include: [
          {
            model: AssetPartRequest,
            as: "request",
            where: { part_id: partId },
            attributes: []
          }
        ]
      });

      const totalUsedCount = usedCountRecords.reduce((sum, record) => sum + (record.used_count || 0), 0);

      // Update the asset part's used_count and balance_count
      const newBalanceCount = assetPart.remaining_count - totalUsedCount;
      await assetPart.update({
        used_count: totalUsedCount,
        balance_count: newBalanceCount
      });

      return {
        part_id: partId,
        old_used_count: assetPart.used_count,
        new_used_count: totalUsedCount,
        old_balance_count: assetPart.balance_count,
        new_balance_count: newBalanceCount,
        total_used_records: usedCountRecords.length
      };
    } catch (error) {
      console.error("Error updating asset part used count for part:", error);
      throw error;
    }
  }

  async recalculateAllAssetPartsUsedCount() {
    try {
      // Get all asset parts
      const allParts = await this.assetPartsRepository.findAll();
      
      const results = [];
      const errors = [];

      for (const part of allParts) {
        try {
          const result = await this.updateAssetPartUsedCountForPart(part.part_id);
          results.push(result);
        } catch (error) {
          errors.push({
            part_id: part.part_id,
            error: error.message
          });
        }
      }

      return {
        updated_parts: results,
        errors: errors,
        summary: {
          total_parts: allParts.length,
          successful_updates: results.length,
          failed_updates: errors.length
        }
      };
    } catch (error) {
      console.error("Error recalculating all asset parts used count:", error);
      throw error;
    }
  }
} 