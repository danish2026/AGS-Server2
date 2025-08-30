import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../shared/dto/data-response-dto";
import { AssetAssignmentPaginationDto } from "./dto/asset_assignment_pagination.dto";
import { CreateAssetAssignmentDto } from "./dto/asset_assignment_create.dto";
import { UpdateAssetAssignmentDto } from "./dto/asset_assignment_update.dto";
import { AssetAssignment } from "./asset_assignment.entity";
import { Assets } from "../ASSET/ASSETS/assets.entity";
import { Users } from "../USERS/users.entity";
import { Department } from "../department/department.entity";

@Injectable()
export class AssetAssignmentService {
  constructor(
    @Inject("AssetAssignmentRepository")
    private readonly assetAssignmentRepository: typeof AssetAssignment,
    @Inject("SEQUELIZE")
    private readonly sequelize: any
  ) {}

  async findAll(paginationDto: AssetAssignmentPaginationDto) {
    try {
      const { take, skip, order, search, page, ...filters } = paginationDto;
      const where: any = { ...filters };
      if (search) {
        where[Op.or] = [{ status: { [Op.iLike]: `%${search}%` } }];
      }
      const { count: totalItems, rows: data } =
        await this.assetAssignmentRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            { model: Assets, attributes: ["asset_id", "name"] },
            { model: Users, attributes: ["user_id", "full_name"] },
            { model: Department, attributes: ["id", "dept_name"] },
          ],
        });
      return new PaginatedDataResponseDto(
        data,
        true,
        "Asset assignments retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const assignment = await this.assetAssignmentRepository.findOne({
        where: { assignment_id: id },
        include: [Assets, Users, Department],
      });
      if (!assignment) {
        throw new NotFoundException("Asset assignment not found");
      }
      return new DataResponseDto(
        assignment,
        true,
        "Asset assignment retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createAssetAssignmentDto: CreateAssetAssignmentDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const dataToCreate = {
        ...createAssetAssignmentDto,
        assigned_date: new Date(createAssetAssignmentDto.assigned_date),
      };
      const assignment = await this.assetAssignmentRepository.create(
        dataToCreate,
        { transaction }
      );
      await transaction.commit();
      return new DataResponseDto(
        assignment,
        true,
        "Asset assignment created successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateAssetAssignmentDto: UpdateAssetAssignmentDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const assignment = await this.assetAssignmentRepository.findByPk(id, {
        transaction,
      });
      if (!assignment) {
        throw new NotFoundException("Asset assignment not found");
      }
      const dataToUpdate = {
        ...updateAssetAssignmentDto,
        ...(updateAssetAssignmentDto.assigned_date && {
          assigned_date: new Date(updateAssetAssignmentDto.assigned_date),
        }),
      };
      await assignment.update(dataToUpdate, { transaction });
      await transaction.commit();
      return new DataResponseDto(
        assignment,
        true,
        "Asset assignment updated successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const assignment = await this.assetAssignmentRepository.findByPk(id, {
        transaction,
      });
      if (!assignment) {
        throw new NotFoundException("Asset assignment not found");
      }
      await assignment.destroy({ transaction });
      await transaction.commit();
      return new DataResponseDto(
        null,
        true,
        "Asset assignment deleted successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
