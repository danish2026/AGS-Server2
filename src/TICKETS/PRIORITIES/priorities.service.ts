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
  CreatePriorityDto,
  QueryPriorityDto,
  UpdatePriorityDto,
  PriorityTicketReportDto,
} from "./dto/priorities.dto";
import { Priorities } from "./priorities.entity";
import { Tickets } from "../TICKET/tickets.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Assets } from "../../ASSET/ASSETS/assets.entity";
import { IssueCategories } from "../ISSUE_CATEGORIES/issue_categories.entity";
import { Op, fn, col, literal } from "sequelize";

@Injectable()
export class PrioritiesService {
  constructor(
    @Inject("PrioritiesRepository")
    private readonly prioritiesRepository: typeof Priorities,
    @Inject("TicketsRepository")
    private readonly ticketsRepository: typeof Tickets
  ) {}

  async create(createDto: CreatePriorityDto) {
    try {
      const priority = await this.prioritiesRepository.create(createDto);
      return new DataResponseDto(
        priority,
        true,
        "Priority created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAllDatas() {
    try {
      const data = await this.prioritiesRepository.findAndCountAll({
        order: [["created_at", "DESC"]],
      });

      return new DataResponseDto(
        data,
        true,
        "Priorities retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryPriorityDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } = await this.prioritiesRepository.findAndCountAll({
        where,
        limit: take,
        offset: skip,
        order: [["created_at", order]],
      });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Priorities retrieved successfully",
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
      const priority = await this.prioritiesRepository.findByPk(id);
      if (!priority) throw new NotFoundException("Priority not found");
      return new DataResponseDto(
        priority,
        true,
        "Priority retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdatePriorityDto) {
    try {
      const priority = await this.prioritiesRepository.findByPk(id);
      if (!priority) throw new NotFoundException("Priority not found");
      await priority.update(updateDto);
      return new DataResponseDto(
        priority,
        true,
        "Priority updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const priority = await this.prioritiesRepository.findByPk(id);
      if (!priority) throw new NotFoundException("Priority not found");
      await priority.destroy();
      return new DataResponseDto(null, true, "Priority deleted successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getTicketReport(query: PriorityTicketReportDto) {
    try {
      const {
        take,
        skip,
        order,
        page,
        priority_id,
        date_from,
        date_to,
        statuses,
        ticket_types,
        include_tickets,
      } = query;

      // Build where clause for tickets
      const where: any = {};

      if (priority_id) {
        where.priority_id = priority_id;
      }

      if (date_from && date_to) {
        where.reported_on = {
          [Op.between]: [new Date(date_from), new Date(date_to)],
        };
      }

      if (statuses && statuses.length > 0) {
        where.status = { [Op.in]: statuses };
      }

      if (ticket_types && ticket_types.length > 0) {
        where.ticket_type = { [Op.in]: ticket_types };
      }

      // Get ticket statistics
      const ticketStats = await this.ticketsRepository.findAll({
        where,
        attributes: [
          "priority_id",
          "status",
          "ticket_type",
          [fn("COUNT", col("ticket_id")), "total_tickets"],
          [
            fn("COUNT", literal("CASE WHEN status = 'resolved' THEN 1 END")),
            "resolved_tickets",
          ],
          [
            fn("COUNT", literal("CASE WHEN status = 'closed' THEN 1 END")),
            "closed_tickets",
          ],
          [
            fn("COUNT", literal("CASE WHEN status = 'open' THEN 1 END")),
            "open_tickets",
          ],
          [
            fn("COUNT", literal("CASE WHEN status = 'in-progress' THEN 1 END")),
            "in_progress_tickets",
          ],
          [fn("AVG", col("estimated_hours")), "avg_estimated_hours"],
          [fn("AVG", col("actual_hours")), "avg_actual_hours"],
        ],
        group: ["priority_id", "status", "ticket_type"],
      });

      // Get priority summary
      const prioritySummary = await this.ticketsRepository.findAll({
        where,
        attributes: [
          "priority_id",
          [fn("COUNT", col("ticket_id")), "total_tickets"],
          [
            fn("COUNT", literal("CASE WHEN status = 'resolved' THEN 1 END")),
            "resolved_tickets",
          ],
          [
            fn("COUNT", literal("CASE WHEN status = 'closed' THEN 1 END")),
            "closed_tickets",
          ],
          [
            fn("COUNT", literal("CASE WHEN status = 'open' THEN 1 END")),
            "open_tickets",
          ],
          [
            fn("COUNT", literal("CASE WHEN status = 'in-progress' THEN 1 END")),
            "in_progress_tickets",
          ],
          [fn("AVG", col("estimated_hours")), "avg_estimated_hours"],
          [fn("AVG", col("actual_hours")), "avg_actual_hours"],
        ],
        group: ["priority_id"],
      });

      // Get all priorities
      const allPriorities = await this.prioritiesRepository.findAll({
        attributes: ["id", "name", "level", "color_code"],
        order: [["level", "ASC"]],
      });

      // Get priority IDs from ticket data
      const priorityIds = [
        ...new Set([
          ...ticketStats.map((stat) => stat.priority_id).filter(Boolean),
          ...prioritySummary
            .map((summary) => summary.priority_id)
            .filter(Boolean),
        ]),
      ];

      // Merge priority data with statistics
      const ticketStatsWithPriority = ticketStats.map((stat) => {
        const priority = allPriorities.find((p) => p.id === stat.priority_id);
        return {
          ...stat.toJSON(),
          priority: priority ? priority.toJSON() : null,
        };
      });

      // Merge priority data with summary
      const prioritySummaryWithPriority = prioritySummary.map((summary) => {
        const priority = allPriorities.find(
          (p) => p.id === summary.priority_id
        );
        return {
          ...summary.toJSON(),
          priority: priority ? priority.toJSON() : null,
        };
      });

      let tickets = null;
      if (include_tickets) {
        const { rows, count } = await this.ticketsRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order || "DESC"]],
          include: [
            {
              model: Employees,
              as: "reporter",
              attributes: [
                "first_name",
                "middle_name",
                "last_name",
                "email",
                "phone",
              ],
            },
            {
              model: Employees,
              as: "assignee",
              attributes: [
                "first_name",
                "middle_name",
                "last_name",
                "email",
                "phone",
              ],
            },
            {
              model: Assets,
              as: "asset",
              attributes: ["name", "serial_number"],
            },
            {
              model: IssueCategories,
              as: "category",
              attributes: ["name", "description"],
            },
            {
              model: Priorities,
              as: "priority",
              attributes: ["name", "level", "color_code"],
            },
          ],
        });
        tickets = { rows, count };
      }

      // Create complete priority summary with all priorities
      const completePrioritySummary = allPriorities.map((priority) => {
        const existingSummary = prioritySummaryWithPriority.find(
          (summary) => summary.priority_id === priority.id
        );

        if (existingSummary) {
          return existingSummary;
        } else {
          // Return priority with zero counts if no tickets exist
          return {
            priority_id: priority.id,
            total_tickets: "0",
            resolved_tickets: "0",
            closed_tickets: "0",
            open_tickets: "0",
            in_progress_tickets: "0",
            avg_estimated_hours: null,
            avg_actual_hours: null,
            priority: priority.toJSON(),
          };
        }
      });

      const reportData = {
        all_priorities: allPriorities.map((p) => p.toJSON()),
        priority_summary: completePrioritySummary,
        ticket_statistics: ticketStatsWithPriority,
        tickets: tickets,
        filters: {
          priority_id,
          date_from,
          date_to,
          statuses,
          ticket_types,
        },
      };

      return new DataResponseDto(
        reportData,
        true,
        "Priority-based ticket report generated successfully"
      );
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
