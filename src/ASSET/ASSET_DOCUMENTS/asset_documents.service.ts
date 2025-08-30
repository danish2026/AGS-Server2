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
import { AssetDocumentsPaginationDto } from "./dto/asset_documents_pagination.dto";
import { CreateAssetDocumentDto } from "./dto/asset_documents_create.dto";
import { UpdateAssetDocumentDto } from "./dto/asset_documents_update.dto";
import { AssetDocuments } from "./asset_documents.entity";
import { Assets } from "../ASSETS/assets.entity";

@Injectable()
export class AssetDocumentsService {
  constructor(
    @Inject("AssetDocumentsRepository")
    private readonly assetDocumentsRepository: typeof AssetDocuments,
    @Inject("SEQUELIZE")
    private readonly sequelize: any
  ) {}

  async findAll(paginationDto: AssetDocumentsPaginationDto) {
    try {
      const { take, skip, order, search, page, ...filters } = paginationDto;

      const where: any = {
        ...filters,
      };

      if (search) {
        where[Op.or] = [
          { doc_type: { [Op.iLike]: `%${search}%` } },
          { file_url: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.assetDocumentsRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            {
              model: Assets,
              attributes: ["asset_id", "name"],
            },
          ],
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Asset documents retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      console.log("error=======>>>>>", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const document = await this.assetDocumentsRepository.findOne({
        where: { doc_id: id },
        include: [Assets],
      });

      if (!document) {
        throw new NotFoundException("Asset document not found");
      }

      return new DataResponseDto(
        document,
        true,
        "Asset document retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createAssetDocumentDto: CreateAssetDocumentDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const document = await this.assetDocumentsRepository.create(
        createAssetDocumentDto,
        { transaction }
      );

      await transaction.commit();

      return new DataResponseDto(
        document,
        true,
        "Asset document created successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateAssetDocumentDto: UpdateAssetDocumentDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const document = await this.assetDocumentsRepository.findByPk(id, {
        transaction,
      });

      if (!document) {
        throw new NotFoundException("Asset document not found");
      }

      await document.update(updateAssetDocumentDto, { transaction });
      await transaction.commit();

      return new DataResponseDto(
        document,
        true,
        "Asset document updated successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const document = await this.assetDocumentsRepository.findByPk(id, {
        transaction,
      });

      if (!document) {
        throw new NotFoundException("Asset document not found");
      }

      await document.destroy({ transaction });
      await transaction.commit();

      return new DataResponseDto(
        null,
        true,
        "Asset document deleted successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getDocumentsByAssetId(assetId: string) {
    try {
      const documents = await this.assetDocumentsRepository.findAll({
        where: { asset_id: assetId },
        include: [Assets],
      });

      if (!documents.length) {
        throw new NotFoundException("No documents found for this asset");
      }

      return new DataResponseDto(
        documents,
        true,
        "Asset documents retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
