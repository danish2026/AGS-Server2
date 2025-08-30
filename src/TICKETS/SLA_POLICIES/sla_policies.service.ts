import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import {
  CreateSlaPolicyDto,
  QuerySlaPolicyDto,
  UpdateSlaPolicyDto,
} from "./dto/sla_policies.dto";
import { SlaPolicies } from "./sla_policies.entity";
import { Priorities } from "../PRIORITIES/priorities.entity";
import { IssueCategories } from "../ISSUE_CATEGORIES/issue_categories.entity";

@Injectable()
export class SlaPoliciesService {
  constructor(
    @Inject("SlaPoliciesRepository")
    private readonly slaPoliciesRepository: typeof SlaPolicies
  ) {}

  async create(createDto: CreateSlaPolicyDto) {
    try {
      const policy = await this.slaPoliciesRepository.create(createDto);
      return new DataResponseDto(
        policy,
        true,
        "SLA policy created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QuerySlaPolicyDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } = await this.slaPoliciesRepository.findAndCountAll({
        where,
        limit: take,
        offset: skip,
        order: [["created_at", order]],
        include: [
          {
            model: Priorities,
            as: "priority_detail",
            attributes: ["name", "description", "color_code"],
          },
          {
            model: IssueCategories,
            as: "category_detail",
            attributes: ["name", "description"],
          },
        ],
      });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "SLA policies retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const policy = await this.slaPoliciesRepository.findByPk(id, {
        include: [
          {
            model: Priorities,
            as: "priority_detail",
            attributes: ["name", "description", "color_code"],
          },
          {
            model: IssueCategories,
            as: "category_detail",
            attributes: ["name", "description"],
          },
        ],
      });
      if (!policy) throw new NotFoundException("SLA policy not found");
      return new DataResponseDto(
        policy,
        true,
        "SLA policy retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateSlaPolicyDto) {
    try {
      const policy = await this.slaPoliciesRepository.findByPk(id);
      if (!policy) throw new NotFoundException("SLA policy not found");
      await policy.update(updateDto);
      return new DataResponseDto(
        policy,
        true,
        "SLA policy updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const policy = await this.slaPoliciesRepository.findByPk(id);
      if (!policy) throw new NotFoundException("SLA policy not found");
      await policy.destroy();
      return new DataResponseDto(null, true, "SLA policy deleted successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
