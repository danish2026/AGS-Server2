import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op, Sequelize, WhereOptions } from "sequelize";
import { Area } from "../../AREA/AREAS/area.entity";
import { AreaType } from "../../AREA/AREA_TYPES/area_type.entity";
import { Assets } from "../../ASSET/ASSETS/assets.entity";
import { AssetParts } from "../../ASSET/ASSET_PARTS/asset_parts.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { EscalationRules } from "../ESCALATION_RULES/escalation_rules.entity";
import { IssueCategories } from "../ISSUE_CATEGORIES/issue_categories.entity";
import { Priorities } from "../PRIORITIES/priorities.entity";
import { SlaPolicies } from "../SLA_POLICIES/sla_policies.entity";
import { TicketHistory } from "../TICKET_HISTORY/ticket_history.entity";
import { TicketSlaTracking } from "../TICKET_SLA_TRACKING/ticket_sla_tracking.entity";
import { TicketWatchers } from "../TICKET_WATCHERS/ticket_watchers";
import {
  CreateTicketDto,
  QueryTicketDto,
  TicketAssignmentDto,
  TicketEscalationDto,
  TicketStatusTransitionDto,
  UpdateTicketDto,
} from "./dto/tickets.dto";
import { Tickets, TicketStatusEnum } from "./tickets.entity";
import { TicketGateway } from "./ticket.gateway";
import { AreaService } from "../../AREA/AREAS/area.service";

@Injectable()
export class TicketsService {
  private readonly logger = new Logger(TicketsService.name);

  constructor(
    @Inject("TicketsRepository")
    private readonly ticketsRepository: typeof Tickets,
    @Inject("TicketHistoryRepository")
    private readonly ticketHistoryRepository: typeof TicketHistory,
    @Inject("TicketSlaTrackingRepository")
    private readonly ticketSlaTrackingRepository: typeof TicketSlaTracking,
    @Inject("SlaPoliciesRepository")
    private readonly slaPoliciesRepository: typeof SlaPolicies,
    @Inject("EscalationRulesRepository")
    private readonly escalationRulesRepository: typeof EscalationRules,
    @Inject("TicketWatchersRepository")
    private readonly ticketWatchersRepository: typeof TicketWatchers,
    @Inject("SEQUELIZE")
    private readonly sequelize: Sequelize,
    private readonly ticketGateway: TicketGateway,
    private readonly areaService: AreaService
  ) {}

  async create(createDto: CreateTicketDto) {
    try {
      // Generate ticket number if not provided
      if (!createDto.ticket_number) {
        createDto.ticket_number = await this.generateTicketNumber();
      }

      // Set default values
      createDto.reported_on = createDto.reported_on || new Date();
      createDto.status = createDto.status || TicketStatusEnum.OPEN;
      createDto.title = createDto.title || "";

      // Auto-pick SLA policy if priority and category are provided but no SLA policy is specified
      if (
        createDto.priority_id &&
        createDto.category_id &&
        !createDto.sla_policy_id
      ) {
        const slaPolicy = await SlaPolicies.findOne({
          where: {
            priority_id: createDto.priority_id,
            category_id: createDto.category_id,
          },
        });
        if (slaPolicy) {
          createDto.sla_policy_id = slaPolicy.id;
        }
      }

      const ticket = await this.ticketsRepository.create(createDto);

      // Create ticket history entry
      await this.createTicketHistory(
        ticket.ticket_id,
        createDto.reported_by,
        "created",
        null,
        null,
        "Ticket created"
      );

      // Initialize SLA tracking if priority and category are provided
      if (createDto.priority_id && createDto.category_id) {
        await this.initializeSlaTracking(ticket);
      }

      // Add reporter as watcher
      await this.addTicketWatcher(
        ticket.ticket_id,
        createDto.reported_by,
        createDto.reported_by
      );

      // Send real-time notifications
      await this.ticketGateway.sendTicketCreated(ticket);

      return new DataResponseDto(ticket, true, "Ticket created successfully");
    } catch (error) {
      this.logger.error(`Error creating ticket: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async bulkCreate(tickets: any) {
    const results = [];
    console.log("----asset_id", tickets);
    for (const ticketDto of tickets) {
      const result = await this.create(ticketDto);
      results.push(result);
    }
    return results;
  }

  async findAllDatas() {
    try {
      const data = await this.ticketsRepository.findAll({
        order: [["created_at", "DESC"]],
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
            model: AssetParts,
            as: "part",
            attributes: ["part_name", "part_type", "model_number"],
          },
          {
            model: Area,
            as: "area",
            attributes: ["area_name"],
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
          {
            model: SlaPolicies,
            as: "sla_policy",
            attributes: ["response_time_hours", "resolution_time_hours"],
          },
        ],
      });

      return new DataResponseDto(data, true, "Tickets retrieved successfully");
    } catch (error) {
      this.logger.error(`Error retrieving tickets: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryTicketDto & { priority?: string }) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        assigned,
        status,
        priority_id,
        category_id,
        date_from,
        date_to,
        priority,
        ...filters
      } = query;
      const where: WhereOptions = { ...filters };

      // Explicitly support filtering by status, priority_id, category_id, and date range
      if (status) {
        where.status = status;
      }
      // If priority name is provided, look up its ID
      if (priority && !priority_id) {
        const priorityObj = await Priorities.findOne({
          where: { name: priority },
        });
        if (priorityObj) {
          where.priority_id = priorityObj.id;
        } else {
          // If priority name does not exist, return no data
          return new PaginatedDataResponseDto(
            [],
            false,
            "No Data",
            0,
            0,
            take,
            page
          );
        }
      } else if (priority_id) {
        where.priority_id = priority_id;
      }
      if (category_id) {
        where.category_id = category_id;
      }
      // Date range filtering
      if (date_from && date_to) {
        where.reported_on = {
          [Op.between]: [new Date(date_from), new Date(date_to)],
        };
      }

      // Assigned/unassigned filter
      if (assigned == 1) {
        where.assigned_to = { [Op.not]: null };
      } else if (assigned == 2) {
        where.assigned_to = null;
      }

      // Advanced search functionality
      if (search) {
        where[Op.or as any] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { ticket_number: { [Op.iLike]: `%${search}%` } },
          { resolution_notes: { [Op.iLike]: `%${search}%` } },
          { "$asset.name$": { [Op.iLike]: `%${search}%` } },
        ];
      }

      // Status filtering with multiple statuses
      if (query.statuses && query.statuses.length > 0) {
        where.status = { [Op.in]: query.statuses };
      }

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
            model: AssetParts,
            as: "part",
            attributes: ["part_name", "part_type", "model_number"],
          },
          {
            model: Area,
            as: "area",
            attributes: ["area_name"],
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
          {
            model: SlaPolicies,
            as: "sla_policy",
            attributes: ["response_time_hours", "resolution_time_hours"],
          },
        ],
        distinct: true,
      });

      if (count === 0) {
        return new PaginatedDataResponseDto(
          [],
          false,
          "No Data",
          0,
          0,
          take,
          page
        );
      }

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Tickets retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error retrieving tickets: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findMobile(query) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        priority_id,
        status,
        category_id,
        date_from,
        date_to,
        statuses,
      } = query;
      let where: any = { assigned_to: query?.assigned_to };

      // Add priority_id filter if provided
      if (priority_id) {
        where.priority_id = priority_id;
      }

      // Add status filter if provided
      if (status) {
        where.status = status;
      }

      // Add category_id filter if provided
      if (category_id) {
        where.category_id = category_id;
      }

      // Date range filtering
      if (date_from && date_to) {
        where.reported_on = {
          [Op.between]: [new Date(date_from), new Date(date_to)],
        };
      }

      // Status filtering with multiple statuses
      if (statuses && statuses.length > 0) {
        where.status = { [Op.in]: statuses };
      }

      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { ticket_number: { [Op.iLike]: `%${search}%` } },
          { resolution_notes: { [Op.iLike]: `%${search}%` } },
          { "$asset.name$": { [Op.iLike]: `%${search}%` } },
        ];
      }

      const result = await this.ticketsRepository.findAndCountAll({
        where,
        limit: take,
        offset: skip,
        order: [
          [{ model: Priorities, as: "priority" }, "level", "DESC"],
          ["created_at", "DESC"],
        ],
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
            model: AssetParts,
            as: "part",
            attributes: ["part_name", "part_type", "model_number"],
          },
          {
            model: Area,
            as: "area",
            attributes: ["area_name"],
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
          {
            model: SlaPolicies,
            as: "sla_policy",
            attributes: ["response_time_hours", "resolution_time_hours"],
          },
        ],
        distinct: true,
      });

      return new PaginatedDataResponseDto(
        result.rows,
        true,
        "Tickets retrieved successfully",
        result.count,
        result.rows.length,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error retrieving tickets: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAllInMobile() {
    try {
      const area = await this.areaService.getAreaTree();
      const category = await IssueCategories.findAll();
      const priority = await Priorities.findAll();
      return new DataResponseDto(
        {
          area: area.data,
          category,
          priority,
        },
        true,
        "Data retrieved successfully"
      );
    } catch (error) {
      this.logger.error(`Error retrieving tickets: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const ticket = await this.ticketsRepository.findByPk(id, {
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
            model: AssetParts,
            as: "part",
            attributes: ["part_name", "part_type", "model_number"],
          },
          {
            model: Area,
            as: "area",
            attributes: ["area_name"],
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
          {
            model: SlaPolicies,
            as: "sla_policy",
            attributes: ["response_time_hours", "resolution_time_hours"],
          },
        ],
      });

      if (!ticket) throw new NotFoundException("Ticket not found");

      // Get ticket history
      // const history = await this.ticketHistoryRepository.findAll({
      //   where: { ticket_id: id },
      //   order: [["created_at", "DESC"]],
      //   include: [
      //     {
      //       model: Employees,
      //       as: "user",
      //       attributes: ["first_name", "middle_name", "last_name"],
      //     },
      //   ],
      // });

      // // Get SLA tracking info
      // const slaTracking = await this.ticketSlaTrackingRepository.findOne({
      //   where: { ticket_id: id },
      //   include: [
      //     {
      //       model: SlaPolicies,
      //       as: "sla_policy",
      //     },
      //   ],
      // });

      // // Get watchers
      // const watchers = await this.ticketWatchersRepository.findAll({
      //   where: { ticket_id: id, is_active: true },
      //   include: [
      //     {
      //       model: Employees,
      //       as: "user",
      //       attributes: ["first_name", "middle_name", "last_name", "email"],
      //     },
      //   ],
      // });

      // const result = {
      //   ...ticket.toJSON(),
      //   history,
      //   sla_tracking: slaTracking,
      //   watchers,
      // };

      return new DataResponseDto(ticket, true, "Ticket retrieved successfully");
    } catch (error) {
      this.logger.error(`Error retrieving ticket: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateTicketDto) {
    try {
      const ticket = await this.ticketsRepository.findByPk(id);
      if (!ticket) throw new NotFoundException("Ticket not found");

      // Store old values for history
      const oldValues = { ...ticket.toJSON() };

      // Update ticket
      await ticket.update(updateDto);

      // Create history entries for changed fields
      await this.createHistoryForChanges(
        id,
        updateDto.reported_by || updateDto.assigned_to,
        oldValues,
        updateDto
      );

      // Handle status transitions
      if (updateDto.status && updateDto.status !== oldValues.status) {
        await this.handleStatusTransition(
          ticket,
          updateDto.status,
          updateDto.reported_by || updateDto.assigned_to
        );
      }

      // Handle assignment changes
      if (
        updateDto.assigned_to &&
        updateDto.assigned_to !== oldValues.assigned_to
      ) {
        await this.handleAssignmentChange(
          ticket,
          updateDto.assigned_to,
          updateDto.reported_by
        );
      }

      // Send real-time notifications
      await this.ticketGateway.sendTicketUpdated(ticket, updateDto);

      return new DataResponseDto(ticket, true, "Ticket updated successfully");
    } catch (error) {
      this.logger.error(`Error updating ticket: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const ticket = await this.ticketsRepository.findByPk(id);
      if (!ticket) throw new NotFoundException("Ticket not found");

      // Hard delete - actually remove the ticket from the database
      await ticket.destroy();

      // Create history entry
      await this.createTicketHistory(
        id,
        ticket.reported_by,
        "deleted",
        null,
        null,
        "Ticket permanently deleted"
      );

      return new DataResponseDto(null, true, "Ticket deleted successfully");
    } catch (error) {
      this.logger.error(`Error deleting ticket: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async bulkRemove(ids: string[]) {
    const transaction = await this.sequelize.transaction();
    try {
      let successCount = 0;
      let notFound: string[] = [];
      for (const id of ids) {
        const ticket = await this.ticketsRepository.findByPk(id, {
          transaction,
        });
        if (!ticket) {
          notFound.push(id);
          continue;
        }
        await ticket.destroy({ transaction });
        await this.createTicketHistory(
          id,
          ticket.reported_by,
          "deleted",
          null,
          null,
          "Ticket permanently deleted (bulk)"
        );
        successCount++;
      }
      await transaction.commit();
      return new DataResponseDto(
        { successCount, notFound },
        true,
        `Bulk delete completed: ${successCount} deleted, ${notFound.length} not found.`
      );
    } catch (error) {
      await transaction.rollback();
      this.logger.error(`Error in bulk deleting tickets: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  // Advanced workflow methods
  async transitionStatus(
    ticketId: string,
    transitionDto: TicketStatusTransitionDto
  ) {
    try {
      const ticket = await this.ticketsRepository.findByPk(ticketId);
      if (!ticket) throw new NotFoundException("Ticket not found");

      const oldStatus = ticket.status;
      const newStatus = transitionDto.status;

      // Validate status transition
      if (!this.isValidStatusTransition(oldStatus, newStatus)) {
        throw new BadRequestException(
          `Invalid status transition from ${oldStatus} to ${newStatus}`
        );
      }

      // Update ticket status
      await ticket.update({
        status: newStatus,
        resolved_on:
          newStatus === TicketStatusEnum.RESOLVED
            ? new Date()
            : ticket.resolved_on,
        closed_date:
          newStatus === TicketStatusEnum.CLOSED
            ? new Date()
            : ticket.closed_date,
        resolution_notes:
          transitionDto.resolution_notes || ticket.resolution_notes,
      });

      // Create history entry
      await this.createTicketHistory(
        ticketId,
        transitionDto.user_id,
        "status_changed",
        oldStatus,
        newStatus,
        transitionDto.comments
      );

      // Handle SLA tracking for status changes
      await this.updateSlaTracking(ticket, newStatus);

      // Send real-time notifications
      await this.ticketGateway.sendStatusChanged(ticket, oldStatus, newStatus);

      return new DataResponseDto(
        ticket,
        true,
        "Ticket status updated successfully"
      );
    } catch (error) {
      this.logger.error(`Error transitioning ticket status: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async assignTicket(ticketId: string, assignmentDto: TicketAssignmentDto) {
    try {
      const ticket = await this.ticketsRepository.findByPk(ticketId);
      if (!ticket) throw new NotFoundException("Ticket not found");

      const oldAssignee = ticket.assigned_to;
      const newAssignee = assignmentDto.assigned_to;

      // Update ticket assignment
      await ticket.update({
        assigned_to: newAssignee,
        status: TicketStatusEnum.IN_PROGRESS,
      });

      // Create history entry
      await this.createTicketHistory(
        ticketId,
        assignmentDto.assigned_by,
        "assigned",
        oldAssignee,
        newAssignee,
        assignmentDto.comments
      );

      // Add assignee as watcher
      await this.addTicketWatcher(
        ticketId,
        newAssignee,
        assignmentDto.assigned_by
      );

      // Send real-time notifications
      await this.ticketGateway.sendTicketAssigned(
        ticket,
        oldAssignee,
        newAssignee
      );

      return new DataResponseDto(ticket, true, "Ticket assigned successfully");
    } catch (error) {
      this.logger.error(`Error assigning ticket: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async escalateTicket(ticketId: string, escalationDto: TicketEscalationDto) {
    try {
      const ticket = await this.ticketsRepository.findByPk(ticketId);
      if (!ticket) throw new NotFoundException("Ticket not found");

      // Find applicable escalation rule
      const escalationRule = await this.findEscalationRule(ticket);
      if (!escalationRule) {
        throw new BadRequestException("No applicable escalation rule found");
      }

      // Update ticket escalation level
      const newEscalationLevel = ticket.escalation_level + 1;
      await ticket.update({
        escalation_level: newEscalationLevel,
        assigned_to: escalationRule.escalate_to_user_id || ticket.assigned_to,
      });

      // Create history entry
      await this.createTicketHistory(
        ticketId,
        escalationDto.escalated_by,
        "escalated",
        ticket.escalation_level.toString(),
        newEscalationLevel.toString(),
        `Escalated to level ${newEscalationLevel}`
      );

      // Send real-time escalation notifications
      await this.ticketGateway.sendTicketEscalated(ticket, newEscalationLevel);

      return new DataResponseDto(ticket, true, "Ticket escalated successfully");
    } catch (error) {
      this.logger.error(`Error escalating ticket: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  // Ticket Status Counts
  async getTicketStatusCounts() {
    try {
      const total = await this.ticketsRepository.count();

      const pending = await this.ticketsRepository.count({
        where: { status: TicketStatusEnum.OPEN },
      });

      const inProgress = await this.ticketsRepository.count({
        where: { status: TicketStatusEnum.IN_PROGRESS },
      });

      const overdue = await this.ticketsRepository.count({
        where: {
          due_date: { [Op.lt]: new Date() },
          status: {
            [Op.in]: [TicketStatusEnum.OPEN, TicketStatusEnum.IN_PROGRESS],
          },
        },
      });

      const completed = await this.ticketsRepository.count({
        where: { status: TicketStatusEnum.CLOSED },
      });

      return new DataResponseDto(
        {
          total,
          pending,
          in_progress: inProgress,
          overdue,
          completed,
        },
        true,
        "Ticket status counts retrieved successfully"
      );
    } catch (error) {
      this.logger.error(`Error getting ticket status counts: ${error.message}`);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  // Ticket Count by Category and Priority
  async getTicketCountByCategoryAndPriority() {
    try {
      const results = await this.ticketsRepository.findAll({
        attributes: [
          [Sequelize.fn("COUNT", Sequelize.col("Tickets.ticket_id")), "count"],
          "priority_id",
          [Sequelize.col("priority.name"), "priority_name"],
        ],
        include: [
          {
            model: Priorities,
            as: "priority",
            attributes: [],
          },
        ],
        group: ["priority_id", "priority.name"],
        raw: true,
      });

      // Get all priorities from the Priorities table
      const allPriorities = await Priorities.findAll({
        attributes: ["id", "name"],
        raw: true,
      });

      // Create response with all priority levels
      const priorityLevels = [
        "Very low",
        "Low",
        "Medium",
        "High",
        "Urgent",
        "Critical",
      ];
      const response = priorityLevels.map((priority) => {
        const found = results.find(
          (item: any) =>
            item.priority_name?.toLowerCase() === priority.toLowerCase()
        );
        const priorityRecord = allPriorities.find(
          (p: any) => p.name?.toLowerCase() === priority.toLowerCase()
        );

        return {
          priority: priority,
          priority_id: priorityRecord ? priorityRecord.id : null,
          count: found ? parseInt((found as any).count) : 0,
        };
      });

      return new DataResponseDto(
        response,
        true,
        "Ticket counts by priority retrieved successfully"
      );
    } catch (error) {
      this.logger.error(
        `Error getting ticket counts by priority: ${error.message}`
      );
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  // Ticket Details by Category and Priority
  async getTicketDetailsByCategoryAndPriority(query: {
    page?: number;
    take?: number;
    skip?: number;
    order?: string;
    priority_id?: string;
  }) {
    try {
      const {
        take = 10,
        skip = 0,
        order = "DESC",
        page = 1,
        priority_id,
      } = query;

      const whereClause: any = {};

      // Add priority_id filter if provided
      if (priority_id) {
        whereClause.priority_id = priority_id;
      }

      // First, get the total count for pagination metadata
      const totalCount = await this.ticketsRepository.count({
        where: whereClause,
      });

      // Then get the paginated tickets
      const tickets = await this.ticketsRepository.findAll({
        where: whereClause,
        attributes: [
          "ticket_id",
          "ticket_number",
          "title",
          "description",
          "status",
          "reported_on",
          "due_date",
          "resolved_on",
          "closed_date",
          "estimated_hours",
          "actual_hours",
          "escalation_level",
          "created_at",
          "updated_at",
        ],
        include: [
          {
            model: IssueCategories,
            as: "category",
            attributes: ["id", "name", "description"],
          },
          {
            model: Priorities,
            as: "priority",
            attributes: ["id", "name", "level", "color_code"],
          },
          {
            model: SlaPolicies,
            as: "sla_policy",
            attributes: ["id", "response_time_hours", "resolution_time_hours"],
          },
          {
            model: Employees,
            as: "reporter",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
          {
            model: Employees,
            as: "assignee",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
          {
            model: Assets,
            as: "asset",
            attributes: [
              "asset_id",
              "name",
              "serial_number",
              "model",
              "manufacturer",
              "purchase_date",
              "warranty_expiry",
            ],
          },
          {
            model: Area,
            as: "area",
            attributes: ["area_id", "area_name", "area_type", "area_category"],
            include: [
              {
                model: AreaType,
                as: "areaType",
                attributes: ["area_type_id", "type_name", "type_description"],
              },
            ],
          },
        ],
        order: [
          ["priority_id", "ASC"],
          ["created_at", order],
        ],
        limit: take,
        offset: skip,
      });

      // Group the paginated tickets by priority
      const priorityGroups = {};
      tickets.forEach((ticket) => {
        const priorityName = ticket.priority?.name || "Unassigned";

        if (!priorityGroups[priorityName]) {
          priorityGroups[priorityName] = [];
        }

        priorityGroups[priorityName].push({
          ticket_id: ticket.ticket_id,
          ticket_number: ticket.ticket_number,
          title: ticket.title,
          description: ticket.description,
          status: ticket.status,
          reported_on: ticket.reported_on,
          due_date: ticket.due_date,
          resolved_on: ticket.resolved_on,
          closed_date: ticket.closed_date,
          estimated_hours: ticket.estimated_hours,
          actual_hours: ticket.actual_hours,
          escalation_level: ticket.escalation_level,
          created_at: ticket.created_at,
          updated_at: ticket.updated_at,
          category: ticket.category,
          priority: ticket.priority,
          sla_policy: ticket.sla_policy,
          reporter: ticket.reporter,
          assignee: ticket.assignee,
          asset: ticket.asset,
          area: ticket.area,
        });
      });

      // Convert to array format and only include priorities with data
      const response = Object.keys(priorityGroups).map((priority) => ({
        priority: priority,
        data: priorityGroups[priority],
      }));

      // Sort by defined priority order
      const priorityOrder = [
        "Very low",
        "Low",
        "Medium",
        "High",
        "Urgent",
        "Critical",
      ];
      const orderedResponse = response.sort(
        (a, b) =>
          priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority)
      );

      // Calculate pagination metadata
      const totalPages: any = Math.ceil(totalCount / take);
      const currentPage = page;
      const itemCount = tickets.length;

      return new PaginatedDataResponseDto(
        orderedResponse,
        true,
        "Ticket details by priority retrieved successfully",
        totalCount,
        itemCount,
        take,
        currentPage,
        totalPages
      );
    } catch (error) {
      this.logger.error(
        `Error getting ticket details by priority: ${error.message}`
      );
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
  // Helper methods
  private async generateTicketNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    const lastTicket = await this.ticketsRepository.findOne({
      where: {
        ticket_number: { [Op.like]: `TKT-${year}${month}-%` },
      },
      order: [["ticket_number", "DESC"]],
    });

    let sequence = 1;
    if (lastTicket) {
      const lastSequence = parseInt(lastTicket.ticket_number.split("-")[2]);
      sequence = lastSequence + 1;
    }

    return `TKT-${year}${month}-${String(sequence).padStart(4, "0")}`;
  }

  private async createTicketHistory(
    ticketId: string,
    userId: string,
    actionType: string,
    oldValue: string | null,
    newValue: string | null,
    comments?: string
  ) {
    await this.ticketHistoryRepository.create({
      ticket_id: ticketId,
      user_id: userId,
      action_type: actionType,
      old_value: oldValue,
      new_value: newValue,
      comments,
    });
  }

  private async createHistoryForChanges(
    ticketId: string,
    userId: string,
    oldValues: any,
    newValues: any
  ) {
    const fieldsToTrack = [
      "title",
      "description",
      "priority_id",
      "category_id",
      "sla_policy_id",
      "due_date",
    ];

    for (const field of fieldsToTrack) {
      if (
        newValues[field] !== undefined &&
        newValues[field] !== oldValues[field]
      ) {
        await this.createTicketHistory(
          ticketId,
          userId,
          "field_updated",
          oldValues[field]?.toString() || null,
          newValues[field]?.toString() || null,
          `Updated ${field}`
        );
      }
    }
  }

  private async initializeSlaTracking(ticket: Tickets) {
    let slaPolicy;

    // If ticket already has an SLA policy ID, use that
    if (ticket.sla_policy_id) {
      slaPolicy = await this.slaPoliciesRepository.findByPk(
        ticket.sla_policy_id
      );
    } else {
      // Otherwise, find by priority and category
      slaPolicy = await this.slaPoliciesRepository.findOne({
        where: {
          priority_id: ticket.priority_id,
          category_id: ticket.category_id,
          is_active: true,
        },
      });
    }

    if (slaPolicy) {
      const responseDueDate = new Date(ticket.reported_on);
      responseDueDate.setHours(
        responseDueDate.getHours() + slaPolicy.response_time_hours
      );

      const resolutionDueDate = new Date(ticket.reported_on);
      resolutionDueDate.setHours(
        resolutionDueDate.getHours() + slaPolicy.resolution_time_hours
      );

      await this.ticketSlaTrackingRepository.create({
        ticket_id: ticket.ticket_id,
        sla_policy_id: slaPolicy.id,
        response_due_date: responseDueDate,
        resolution_due_date: resolutionDueDate,
      });
    }
  }

  private async updateSlaTracking(
    ticket: Tickets,
    newStatus: TicketStatusEnum
  ) {
    const slaTracking = await this.ticketSlaTrackingRepository.findOne({
      where: { ticket_id: ticket.ticket_id },
    });

    if (slaTracking) {
      const updates: any = {};

      if (
        newStatus === TicketStatusEnum.IN_PROGRESS &&
        !slaTracking.first_response_date
      ) {
        updates.first_response_date = new Date();
      }

      if (
        newStatus === TicketStatusEnum.RESOLVED &&
        !slaTracking.resolution_date
      ) {
        updates.resolution_date = new Date();
      }

      if (Object.keys(updates).length > 0) {
        await slaTracking.update(updates);
      }
    }
  }

  private async addTicketWatcher(
    ticketId: string,
    userId: string,
    addedBy: string
  ) {
    const existingWatcher = await this.ticketWatchersRepository.findOne({
      where: { ticket_id: ticketId, user_id: userId },
    });

    if (!existingWatcher) {
      await this.ticketWatchersRepository.create({
        ticket_id: ticketId,
        user_id: userId,
        added_by: addedBy,
        added_date: new Date(),
        is_active: true,
      });
    }
  }

  private async findEscalationRule(ticket: Tickets) {
    return await this.escalationRulesRepository.findOne({
      where: {
        priority_id: ticket.priority_id,
        category_id: ticket.category_id,
        is_active: true,
      },
    });
  }

  private isValidStatusTransition(
    oldStatus: TicketStatusEnum,
    newStatus: TicketStatusEnum
  ): boolean {
    const validTransitions = {
      [TicketStatusEnum.OPEN]: [
        TicketStatusEnum.IN_PROGRESS,
        TicketStatusEnum.CLOSED,
      ],
      [TicketStatusEnum.IN_PROGRESS]: [
        TicketStatusEnum.RESOLVED,
        TicketStatusEnum.CLOSED,
        TicketStatusEnum.REOPENED,
      ],
      [TicketStatusEnum.RESOLVED]: [
        TicketStatusEnum.CLOSED,
        TicketStatusEnum.REOPENED,
      ],
      [TicketStatusEnum.CLOSED]: [TicketStatusEnum.REOPENED],
      [TicketStatusEnum.REOPENED]: [
        TicketStatusEnum.IN_PROGRESS,
        TicketStatusEnum.CLOSED,
      ],
    };

    return validTransitions[oldStatus]?.includes(newStatus) || false;
  }

  private async handleStatusTransition(
    ticket: Tickets,
    newStatus: TicketStatusEnum,
    userId: string
  ) {
    // Additional logic for status transitions
    if (newStatus === TicketStatusEnum.RESOLVED) {
      await ticket.update({ resolved_on: new Date() });
    } else if (newStatus === TicketStatusEnum.CLOSED) {
      await ticket.update({ closed_date: new Date() });
    }
  }

  private async handleAssignmentChange(
    ticket: Tickets,
    newAssignee: string,
    userId: string
  ) {
    // Add new assignee as watcher
    await this.addTicketWatcher(ticket.ticket_id, newAssignee, userId);
  }
}
