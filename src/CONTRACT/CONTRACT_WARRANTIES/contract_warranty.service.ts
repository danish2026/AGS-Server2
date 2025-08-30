import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  Logger,
} from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { ContractWarranty } from "./contract_warranty.entity";
import {
  CreateContractWarrantyDto,
  UpdateContractWarrantyDto,
  QueryContractWarrantyDto,
} from "./dto/contract_warranty.dto";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";

@Injectable()
export class ContractWarrantyService {
  private readonly logger = new Logger(ContractWarrantyService.name);

  constructor(
    @Inject("ContractWarrantyRepository")
    private readonly contractWarrantyRepository: typeof ContractWarranty
  ) {}

  async create(createDto: CreateContractWarrantyDto) {
    try {
      const warranty = await this.contractWarrantyRepository.create(createDto);
      return new DataResponseDto(
        warranty,
        true,
        "Contract warranty created successfully"
      );
    } catch (error) {
      console.log(error);
      this.logger.error(`Error creating contract warranty: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryContractWarrantyDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where = { ...filters };
      const { rows, count } =
        await this.contractWarrantyRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["start_date", order || "DESC"]],
          distinct: true,
        });
      return new PaginatedDataResponseDto(
        rows,
        true,
        "Contract warranties retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(
        `Error retrieving contract warranties: ${error.message}`
      );
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const warranty = await this.contractWarrantyRepository.findByPk(id);
      if (!warranty) throw new NotFoundException("Contract warranty not found");
      return new DataResponseDto(
        warranty,
        true,
        "Contract warranty retrieved successfully"
      );
    } catch (error) {
      this.logger.error(`Error retrieving contract warranty: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateContractWarrantyDto) {
    try {
      const warranty = await this.contractWarrantyRepository.findByPk(id);
      if (!warranty) throw new NotFoundException("Contract warranty not found");
      await warranty.update(updateDto);
      return new DataResponseDto(
        warranty,
        true,
        "Contract warranty updated successfully"
      );
    } catch (error) {
      this.logger.error(`Error updating contract warranty: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const warranty = await this.contractWarrantyRepository.findByPk(id);
      if (!warranty) throw new NotFoundException("Contract warranty not found");
      await warranty.destroy();
      return new DataResponseDto(
        null,
        true,
        "Contract warranty deleted successfully"
      );
    } catch (error) {
      this.logger.error(`Error deleting contract warranty: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
