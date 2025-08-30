import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  Logger,
} from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { Contract } from "./contract.entity";
import {
  CreateContractDto,
  UpdateContractDto,
  QueryContractDto,
} from "./dto/contract.dto";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { Op } from "sequelize";
import { Vendor } from "../../VENDORS/VENDOR/vendors.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Users } from "../../USERS/users.entity";

@Injectable()
export class ContractService {
  private readonly logger = new Logger(ContractService.name);

  constructor(
    @Inject("ContractRepository")
    private readonly contractRepository: typeof Contract
  ) {}

  async create(createDto: CreateContractDto) {
    try {
      const contract = await this.contractRepository.create(createDto);
      return new DataResponseDto(
        contract,
        true,
        "Contract created successfully"
      );
    } catch (error) {
      this.logger.error(`Error creating contract: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryContractDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      let whereClause: any = { ...filters };
      if (search) {
        whereClause = {
          ...whereClause,
          [Op.or]: [
            { '$vendor.business_name$': { [Op.iLike]: `%${search}%` } },
            { '$creator.user.full_name$': { [Op.iLike]: `%${search}%` } },
          ],
        };
      }
      const include = [
        {
          model: Vendor,
          attributes: ["business_name"],
        },
        {
          model: Employees,
          attributes: ["first_name"],
          as: 'creator',
          include: [
            {
              model: Users,
              attributes: ["full_name"],
              as: 'user',
            },
          ],
        },
      ];
      const { rows, count } = await this.contractRepository.findAndCountAll({
        where: whereClause,
        limit: take,
        offset: skip,
        order: [["created_at", order || "DESC"]],
        distinct: true,
        include,
      });
      return new PaginatedDataResponseDto(
        rows,
        true,
        "Contracts retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error retrieving contracts: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const contract = await this.contractRepository.findByPk(id);
      if (!contract) throw new NotFoundException("Contract not found");
      return new DataResponseDto(
        contract,
        true,
        "Contract retrieved successfully"
      );
    } catch (error) {
      this.logger.error(`Error retrieving contract: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateContractDto) {
    try {
      const contract = await this.contractRepository.findByPk(id);
      if (!contract) throw new NotFoundException("Contract not found");
      await contract.update(updateDto);
      return new DataResponseDto(
        contract,
        true,
        "Contract updated successfully"
      );
    } catch (error) {
      this.logger.error(`Error updating contract: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const contract = await this.contractRepository.findByPk(id);
      if (!contract) throw new NotFoundException("Contract not found");
      await contract.destroy();
      return new DataResponseDto(null, true, "Contract deleted successfully");
    } catch (error) {
      this.logger.error(`Error deleting contract: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findExpiredContracts() {
    try {
      const today = new Date();
      const expiredContracts = await this.contractRepository.findAll({
        where: {
          end_date: { [Op.lt]: today },
        },
        order: [["end_date", "DESC"]],
      });
      return new DataResponseDto(
        expiredContracts,
        true,
        "Expired contracts retrieved successfully"
      );
    } catch (error) {
      this.logger.error(`Error retrieving expired contracts: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
