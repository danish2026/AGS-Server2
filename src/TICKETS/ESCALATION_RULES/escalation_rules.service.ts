import {
  Injectable,
  Inject,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { EscalationRules } from "./escalation_rules.entity";
import {
  CreateEscalationRuleDto,
  UpdateEscalationRuleDto,
  QueryEscalationRuleDto,
} from "./dto/escalation_rules.dto";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { Op } from "sequelize";

@Injectable()
export class EscalationRulesService {
  constructor(
    @Inject("EscalationRulesRepository")
    private readonly escalationRulesRepository: typeof EscalationRules
  ) {}

  async create(createDto: CreateEscalationRuleDto) {
    try {
      const rule = await this.escalationRulesRepository.create(createDto);
      return new DataResponseDto(
        rule,
        true,
        "Escalation rule created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryEscalationRuleDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } =
        await this.escalationRulesRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Escalation rules retrieved successfully",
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
      const rule = await this.escalationRulesRepository.findByPk(id);
      if (!rule) throw new NotFoundException("Escalation rule not found");
      return new DataResponseDto(
        rule,
        true,
        "Escalation rule retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateEscalationRuleDto) {
    try {
      const rule = await this.escalationRulesRepository.findByPk(id);
      if (!rule) throw new NotFoundException("Escalation rule not found");
      await rule.update(updateDto);
      return new DataResponseDto(
        rule,
        true,
        "Escalation rule updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const rule = await this.escalationRulesRepository.findByPk(id);
      if (!rule) throw new NotFoundException("Escalation rule not found");
      await rule.destroy();
      return new DataResponseDto(
        null,
        true,
        "Escalation rule deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
