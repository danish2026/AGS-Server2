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
  CreateAssetHistoryDto,
  QueryAssetHistoryDto,
  UpdateAssetHistoryDto,
  ComprehensiveAssetHistoryDto,
  DetailedAssetHistoryDto,
} from "./dto/asset_history.dto";
import { AssetHistory } from "./asset_history.entity";
import { Assets } from "../ASSETS/assets.entity";
import { AssetParts } from "../ASSET_PARTS/asset_parts.entity";
import { Employees } from "../../EMPLOYEES/employees.entity";
import { Tickets, TicketStatusEnum, TicketTypeEnum } from "../../TICKETS/TICKET/tickets.entity";
import { IssueCategories } from "../../TICKETS/ISSUE_CATEGORIES/issue_categories.entity";
import { Priorities } from "../../TICKETS/PRIORITIES/priorities.entity";
import { Area } from "../../AREA/AREAS/area.entity";
import { AssetCategories } from "../ASSET_CATEGORIES/asset_categories.entity";
import { Vendor } from "../../VENDORS/VENDOR/vendors.entity";
import { PartMaintenanceLog } from "../../ASSET_PARTS_TABLES/PART_MAINTENANCE_LOG/part_maintenance_log.entity";
import { Op } from "sequelize";

@Injectable()
export class AssetHistoryService {
  constructor(
    @Inject("AssetHistoryRepository")
    private readonly assetHistoryRepository: typeof AssetHistory,
    @Inject("TicketsRepository")
    private readonly ticketsRepository: typeof Tickets,
    @Inject("AssetPartsRepository")
    private readonly assetPartsRepository: typeof AssetParts
  ) {}

  async create(createDto: CreateAssetHistoryDto) {
    try {
      const history = await this.assetHistoryRepository.create(createDto);
      return new DataResponseDto(
        history,
        true,
        "Asset history created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryAssetHistoryDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      const { rows, count } =
        await this.assetHistoryRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            {
              model: Assets,
              as: "asset",
              attributes: ["asset_id", "asset_code", "name"],
            },
            {
              model: AssetParts,
              as: "part",
              attributes: ["part_id", "part_code", "part_name"],
            },
            {
              model: Employees,
              as: "user",
              attributes: ["employee_id", "first_name", "last_name"],
            },
          ],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Asset histories retrieved successfully",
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
      const history = await this.assetHistoryRepository.findByPk(id, {
        include: [
          {
            model: Assets,
            as: "asset",
            attributes: ["asset_id", "asset_code", "name"],
          },
          {
            model: AssetParts,
            as: "part",
            attributes: ["part_id", "part_code", "part_name"],
          },
          {
            model: Employees,
            as: "user",
            attributes: ["employee_id", "first_name", "last_name"],
          },
        ],
      });
      if (!history) throw new NotFoundException("Asset history not found");
      return new DataResponseDto(
        history,
        true,
        "Asset history retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findByAssetId(assetId: string, query: QueryAssetHistoryDto) {
    try {
      const { take, skip, order, page, ...filters } = query;
      const where: any = { ...filters, asset_id: assetId };

      const { rows, count } =
        await this.assetHistoryRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            {
              model: Assets,
              as: "asset",
              attributes: ["asset_id", "asset_code", "name"],
            },
            {
              model: AssetParts,
              as: "part",
              attributes: ["part_id", "part_code", "part_name"],
            },
            {
              model: Employees,
              as: "user",
              attributes: ["employee_id", "first_name", "last_name"],
            },
          ],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Asset history for specific asset retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findByPartId(partId: string, query: QueryAssetHistoryDto) {
    try {
      const { take, skip, order, page, ...filters } = query;
      const where: any = { ...filters, part_id: partId };

      const { rows, count } =
        await this.assetHistoryRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            {
              model: Assets,
              as: "asset",
              attributes: ["asset_id", "asset_code", "name"],
            },
            {
              model: AssetParts,
              as: "part",
              attributes: ["part_id", "part_code", "part_name"],
            },
            {
              model: Employees,
              as: "user",
              attributes: ["employee_id", "first_name", "last_name"],
            },
          ],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Asset history for specific part retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateAssetHistoryDto) {
    try {
      const history = await this.assetHistoryRepository.findByPk(id);
      if (!history) throw new NotFoundException("Asset history not found");
      await history.update(updateDto);
      return new DataResponseDto(
        history,
        true,
        "Asset history updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const history = await this.assetHistoryRepository.findByPk(id);
      if (!history) throw new NotFoundException("Asset history not found");
      await history.destroy();
      return new DataResponseDto(
        null,
        true,
        "Asset history deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  // Helper method to log asset changes
  async logAssetChange(
    assetId: string,
    userId: string,
    actionType: string,
    fieldName?: string,
    oldValue?: string,
    newValue?: string,
    comments?: string
  ) {
    try {
      const historyData: CreateAssetHistoryDto = {
        asset_id: assetId,
        user_id: userId,
        action_type: actionType,
        field_name: fieldName,
        old_value: oldValue,
        new_value: newValue,
        comments,
        change_type: "asset",
      };

      await this.assetHistoryRepository.create(historyData);
    } catch (error) {
      console.error("Error logging asset change:", error);
    }
  }

  // Helper method to log part changes
  async logPartChange(
    assetId: string,
    partId: string,
    userId: string,
    actionType: string,
    fieldName?: string,
    oldValue?: string,
    newValue?: string,
    comments?: string
  ) {
    try {
      const historyData: CreateAssetHistoryDto = {
        asset_id: assetId,
        part_id: partId,
        user_id: userId,
        action_type: actionType,
        field_name: fieldName,
        old_value: oldValue,
        new_value: newValue,
        comments,
        change_type: "part",
      };

      await this.assetHistoryRepository.create(historyData);
    } catch (error) {
      console.error("Error logging part change:", error);
    }
  }

  async logMaintenanceHistory(
    assetId: string,
    ticketId: string,
    userId: string,
    actionType: string,
    ticketData: any,
    comments?: string
  ) {
    try {
      const historyData: CreateAssetHistoryDto = {
        asset_id: assetId,
        user_id: userId,
        action_type: actionType,
        field_name: "maintenance_ticket",
        old_value: null,
        new_value: JSON.stringify({
          ticket_id: ticketId,
          ticket_number: ticketData.ticket_number,
          title: ticketData.title,
          status: ticketData.status,
          ticket_type: ticketData.ticket_type,
          priority: ticketData.priority?.name,
          assigned_to: ticketData.assigned_to,
          estimated_hours: ticketData.estimated_hours,
          actual_hours: ticketData.actual_hours,
          resolution_notes: ticketData.resolution_notes,
        }),
        comments,
        change_type: "asset",
      };

      await this.assetHistoryRepository.create(historyData);
    } catch (error) {
      console.error("Error logging maintenance history:", error);
    }
  }

  async getMaintenanceHistoryByAssetId(assetId: string, query: any = {}) {
    try {
      const { 
        take = 50, 
        skip = 0, 
        order = "DESC", 
        page = 1,
        status,
        ticket_type = "Maintenance",
        date_from,
        date_to 
      } = query;

      // Verify asset exists
      const asset = await Assets.findByPk(assetId);
      if (!asset) {
        throw new NotFoundException("Asset not found");
      }

      // Build where clause for tickets
      const whereClause: any = {
        asset_id: assetId,
        ticket_type: ticket_type,
      };

      if (status) {
        whereClause.status = status;
      }

      if (date_from) {
        whereClause.created_at = { [Op.gte]: new Date(date_from) };
      }

      if (date_to) {
        if (whereClause.created_at) {
          whereClause.created_at[Op.lte] = new Date(date_to);
        } else {
          whereClause.created_at = { [Op.lte]: new Date(date_to) };
        }
      }

      // Get maintenance tickets
      const { rows: maintenanceTickets, count } = await this.ticketsRepository.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Employees,
            as: "assignee",
            attributes: ["employee_id", "first_name", "last_name"],
          },
          {
            model: Employees,
            as: "reporter",
            attributes: ["employee_id", "first_name", "last_name"],
          },
          {
            model: Priorities,
            as: "priority",
            attributes: ["id", "name", "level"],
          },
        ],
        limit: take,
        offset: skip,
        order: [["created_at", order]],
      });

      // Transform tickets to maintenance history format
      const maintenanceHistory = maintenanceTickets.map(ticket => {
        let maintenanceDate = ticket.resolved_on || ticket.closed_date || ticket.created_at;
        
        let performedBy = "System";
        if (ticket.assignee) {
          performedBy = `${ticket.assignee.first_name} ${ticket.assignee.last_name}`;
        } else if (ticket.reporter) {
          performedBy = `${ticket.reporter.first_name} ${ticket.reporter.last_name}`;
        }

        let cost = "0.00";
        if (ticket.actual_hours) {
          cost = (ticket.actual_hours * 50).toFixed(2);
        } else if (ticket.estimated_hours) {
          cost = (ticket.estimated_hours * 50).toFixed(2);
        }

        return {
          maintenance_id: ticket.ticket_id,
          ticket_number: ticket.ticket_number,
          title: ticket.title,
          description: ticket.description,
          status: ticket.status,
          priority: ticket.priority?.name || "Medium",
          priority_level: ticket.priority?.level || 3,
          date: maintenanceDate,
          created_date: ticket.created_at,
          due_date: ticket.due_date,
          resolved_date: ticket.resolved_on,
          closed_date: ticket.closed_date,
          performed_by: performedBy,
          assigned_to: ticket.assignee ? `${ticket.assignee.first_name} ${ticket.assignee.last_name}` : null,
          reported_by: ticket.reporter ? `${ticket.reporter.first_name} ${ticket.reporter.last_name}` : null,
          resolution_notes: ticket.resolution_notes,
          estimated_hours: ticket.estimated_hours,
          actual_hours: ticket.actual_hours,
          cost: cost,
          vendor: "Internal",
          escalation_level: ticket.escalation_level || 0,
          source: ticket.source,
          source_note: ticket.source_note,
        };
      });

      return new PaginatedDataResponseDto(
        maintenanceHistory,
        true,
        "Maintenance history retrieved successfully",
        count,
        maintenanceHistory.length,
        take,
        page
      );
    } catch (error) {
      console.error("Error getting maintenance history:", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  // Method to create sample maintenance tickets for testing
  async createSampleMaintenanceTickets(assetId: string) {
    try {
      // Verify asset exists
      const asset = await Assets.findByPk(assetId);
      if (!asset) {
        throw new NotFoundException("Asset not found");
      }

      // Get a sample employee for testing
      const sampleEmployee = await Employees.findOne({
        where: {},
        limit: 1
      });

      if (!sampleEmployee) {
        throw new NotFoundException("No employees found for creating sample tickets");
      }

      // Get a sample priority for testing
      const samplePriority = await Priorities.findOne({
        where: {},
        limit: 1
      });

      if (!samplePriority) {
        throw new NotFoundException("No priorities found for creating sample tickets");
      }

      const sampleTickets = [
        {
          ticket_number: `MT-${Date.now()}-001`,
          title: "Routine Maintenance Check",
          description: "Monthly routine maintenance check for computer hardware and software updates",
          asset_id: assetId,
          reported_by: sampleEmployee.employee_id,
          assigned_to: sampleEmployee.employee_id,
          priority_id: samplePriority.id,
          ticket_type: TicketTypeEnum.MAINTENANCE,
          status: TicketStatusEnum.RESOLVED,
          estimated_hours: 2.0,
          actual_hours: 1.5,
          resolution_notes: "Completed routine maintenance. All systems functioning properly.",
          resolved_on: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
          reported_on: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
        },
        {
          ticket_number: `MT-${Date.now()}-002`,
          title: "Hardware Upgrade",
          description: "Upgrade RAM and SSD for improved performance",
          asset_id: assetId,
          reported_by: sampleEmployee.employee_id,
          assigned_to: sampleEmployee.employee_id,
          priority_id: samplePriority.id,
          ticket_type: TicketTypeEnum.MAINTENANCE,
          status: TicketStatusEnum.CLOSED,
          estimated_hours: 4.0,
          actual_hours: 3.5,
          resolution_notes: "Successfully upgraded RAM to 16GB and installed 512GB SSD. Performance improved significantly.",
          resolved_on: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
          closed_date: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000), // 13 days ago
          reported_on: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
        },
        {
          ticket_number: `MT-${Date.now()}-003`,
          title: "Software Installation",
          description: "Install new software packages and update existing applications",
          asset_id: assetId,
          reported_by: sampleEmployee.employee_id,
          assigned_to: sampleEmployee.employee_id,
          priority_id: samplePriority.id,
          ticket_type: TicketTypeEnum.MAINTENANCE,
          status: TicketStatusEnum.IN_PROGRESS,
          estimated_hours: 3.0,
          actual_hours: 1.0,
          resolution_notes: "In progress - installing required software packages",
          reported_on: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        },
        {
          ticket_number: `MT-${Date.now()}-004`,
          title: "System Diagnostics",
          description: "Run comprehensive system diagnostics to identify potential issues",
          asset_id: assetId,
          reported_by: sampleEmployee.employee_id,
          assigned_to: sampleEmployee.employee_id,
          priority_id: samplePriority.id,
          ticket_type: TicketTypeEnum.MAINTENANCE,
          status: TicketStatusEnum.OPEN,
          estimated_hours: 2.5,
          reported_on: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        }
      ];

      const createdTickets = [];
      for (const ticketData of sampleTickets) {
        const ticket = await this.ticketsRepository.create(ticketData);
        createdTickets.push(ticket);
      }

      return new DataResponseDto(
        createdTickets,
        true,
        "Sample maintenance tickets created successfully"
      );
    } catch (error) {
      console.error("Error creating sample maintenance tickets:", error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  // Comprehensive asset history method
  async getComprehensiveAssetHistory(query: ComprehensiveAssetHistoryDto) {
    try {
      const {
        asset_id,
        include_tickets = true,
        include_parts = true,
        include_asset_history = true,
        date_from,
        date_to,
        ticket_status,
        ticket_type,
        part_status,
        take = 50,
        skip = 0,
        order = "DESC",
        page = 1,
      } = query;

      // Verify asset exists
      const asset = await Assets.findByPk(asset_id);
      if (!asset) {
        throw new NotFoundException("Asset not found");
      }

      const result: any = {
        asset: {
          asset_id: asset.asset_id,
          asset_code: asset.asset_code,
          name: asset.name,
          status: asset.status,
        },
        history: [],
        tickets: [],
        parts: [],
        summary: {
          total_history_entries: 0,
          total_tickets: 0,
          total_parts: 0,
          maintenance_tickets: 0,
          active_parts: 0,
          ticket_status_breakdown: {
            open: 0,
            "in-progress": 0,
            resolved: 0,
            closed: 0,
            Reopened: 0,
          },
          ticket_type_breakdown: {
            Maintenance: 0,
            Electrical: 0,
            Safety: 0,
            Damage: 0,
            Others: 0,
          },
          part_status_breakdown: {
            Active: 0,
            Faulty: 0,
            Replaced: 0,
            Retired: 0,
          },
        },
      };

      // Get asset history
      if (include_asset_history) {
        const historyWhere: any = { asset_id };
        if (date_from) {
          historyWhere.created_at = { [Op.gte]: new Date(date_from) };
        }
        if (date_to) {
          historyWhere.created_at = { 
            ...historyWhere.created_at, 
            [Op.lte]: new Date(date_to) 
          };
        }

        const assetHistory = await this.assetHistoryRepository.findAll({
          where: historyWhere,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            {
              model: Assets,
              as: "asset",
              attributes: ["asset_id", "asset_code", "name"],
            },
            {
              model: AssetParts,
              as: "part",
              attributes: ["part_id", "part_code", "part_name"],
            },
            {
              model: Employees,
              as: "user",
              attributes: ["employee_id", "first_name", "last_name"],
            },
          ],
        });

        result.history = assetHistory.map(h => ({
          id: h.id,
          action_type: h.action_type,
          change_type: h.change_type,
          field_name: h.field_name,
          old_value: h.old_value,
          new_value: h.new_value,
          comments: h.comments,
          created_at: h.created_at,
          user: h.user,
          part: h.part,
        }));

        result.summary.total_history_entries = assetHistory.length;
      }

      // Get tickets for this asset
      if (include_tickets) {
        const ticketsWhere: any = { asset_id };
        if (date_from) {
          ticketsWhere.created_at = { [Op.gte]: new Date(date_from) };
        }
        if (date_to) {
          ticketsWhere.created_at = { 
            ...ticketsWhere.created_at, 
            [Op.lte]: new Date(date_to) 
          };
        }
        if (ticket_status) {
          ticketsWhere.status = ticket_status;
        }
        if (ticket_type) {
          ticketsWhere.ticket_type = ticket_type;
        }

        const tickets = await this.ticketsRepository.findAll({
          where: ticketsWhere,
          include: [
            {
              model: IssueCategories,
              as: "category",
              attributes: ["id", "name"],
            },
            {
              model: Priorities,
              as: "priority",
              attributes: ["id", "name"],
            },
            {
              model: Employees,
              as: "reporter",
              attributes: ["employee_id", "first_name", "last_name"],
            },
            {
              model: Employees,
              as: "assignee",
              attributes: ["employee_id", "first_name", "last_name"],
            },
            {
              model: Area,
              as: "area",
              attributes: ["area_id", "area_name"],
            },
          ],
          order: [["created_at", order]],
        });

        result.tickets = tickets.map(t => ({
          ticket_id: t.ticket_id,
          ticket_number: t.ticket_number,
          title: t.title,
          description: t.description,
          status: t.status,
          ticket_type: t.ticket_type,
          source: t.source,
          reported_on: t.reported_on,
          due_date: t.due_date,
          resolved_on: t.resolved_on,
          closed_date: t.closed_date,
          resolution_notes: t.resolution_notes,
          estimated_hours: t.estimated_hours,
          actual_hours: t.actual_hours,
          escalation_level: t.escalation_level,
          created_at: t.created_at,
          category: t.category,
          priority: t.priority,
          reporter: t.reporter,
          assignee: t.assignee,
          area: t.area,
          // Enhanced status information
          status_info: {
            status: t.status,
            is_open: t.status === "open",
            is_in_progress: t.status === "in-progress",
            is_resolved: t.status === "resolved",
            is_closed: t.status === "closed",
            is_reopened: t.status === "Reopened",
            is_overdue: t.due_date && new Date() > new Date(t.due_date) && t.status !== "closed" && t.status !== "resolved",
            days_since_created: Math.floor((new Date().getTime() - new Date(t.created_at).getTime()) / (1000 * 60 * 60 * 24)),
            days_since_reported: t.reported_on ? Math.floor((new Date().getTime() - new Date(t.reported_on).getTime()) / (1000 * 60 * 60 * 24)) : null,
          },
        }));

        result.summary.total_tickets = tickets.length;
        result.summary.maintenance_tickets = tickets.filter(t => 
          t.ticket_type === "Maintenance"
        ).length;

        // Calculate status breakdowns
        tickets.forEach(ticket => {
          if (ticket.status) {
            result.summary.ticket_status_breakdown[ticket.status]++;
          }
          if (ticket.ticket_type) {
            result.summary.ticket_type_breakdown[ticket.ticket_type]++;
          }
        });
      }

      // Get parts for this asset
      if (include_parts) {
        const partsWhere: any = { asset_id };
        if (part_status) {
          partsWhere.status = part_status;
        }

        const parts = await this.assetPartsRepository.findAll({
          where: partsWhere,
          include: [
            {
              model: Assets,
              as: "asset",
              attributes: ["asset_id", "asset_code", "name"],
            },
          ],
          order: [["created_at", order]],
        });

        result.parts = parts.map(p => ({
          part_id: p.part_id,
          part_code: p.part_code,
          part_name: p.part_name,
          part_type: p.part_type,
          serial_number: p.serial_number,
          model_number: p.model_number,
          manufacturer: p.manufacturer,
          status: p.status,
          condition: p.condition,
          warranty: p.warranty,
          install_date: p.install_date,
          warranty_expiry: p.warranty_expiry,
          purchase_date: p.purchase_date,
          start_operation_date: p.start_operation_date,
          current_value: p.current_value,
          count: p.count,
          used_count: p.used_count,
          remaining_count: p.remaining_count,
          notes: p.notes,
          created_at: p.created_at,
          updated_at: p.updated_at,
          // Enhanced status information
          status_info: {
            status: p.status,
            is_active: p.status === "Active",
            is_faulty: p.status === "Faulty",
            is_replaced: p.status === "Replaced",
            is_retired: p.status === "Retired",
            is_warranty_expired: p.warranty_expiry && new Date() > new Date(p.warranty_expiry),
            days_since_install: p.install_date ? Math.floor((new Date().getTime() - new Date(p.install_date).getTime()) / (1000 * 60 * 60 * 24)) : null,
            usage_percentage: p.count > 0 ? Math.round((p.used_count / p.count) * 100) : 0,
          },
        }));

        result.summary.total_parts = parts.length;
        result.summary.active_parts = parts.filter(p => p.status === "Active").length;

        // Calculate part status breakdown
        parts.forEach(part => {
          if (part.status) {
            result.summary.part_status_breakdown[part.status]++;
          }
        });
      }

      return new DataResponseDto(
        result,
        true,
        "Comprehensive asset history retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getDetailedAssetHistory(query: DetailedAssetHistoryDto) {
    try {
      const { asset_id, include_maintenance_history = true, include_additional_info = true } = query;

      // Get asset with all related data
      const asset = await Assets.findByPk(asset_id, {
        include: [
                      {
              model: AssetCategories,
              as: "category",
              attributes: ["category_id", "name"],
            },
          {
            model: Employees,
            as: "assigned",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
          {
            model: Area,
            as: "location",
            attributes: ["area_id", "area_name"],
          },
        ],
      });

      if (!asset) {
        throw new NotFoundException("Asset not found");
      }

      // Get maintenance history from tickets
      let maintenanceHistory = [];
      if (include_maintenance_history) {
        // Get all maintenance tickets for this asset (not just resolved/closed)
        const maintenanceTickets = await this.ticketsRepository.findAll({
          where: {
            asset_id,
            ticket_type: "Maintenance",
          },
          include: [
            {
              model: Employees,
              as: "assignee",
              attributes: ["employee_id", "first_name", "last_name"],
            },
            {
              model: Employees,
              as: "reporter",
              attributes: ["employee_id", "first_name", "last_name"],
            },
            {
              model: Priorities,
              as: "priority",
              attributes: ["id", "name", "level"],
            },
          ],
          order: [["created_at", "DESC"]],
        });

        maintenanceHistory = maintenanceTickets.map(ticket => {
          // Determine the most relevant date for this maintenance record
          let maintenanceDate = ticket.resolved_on || ticket.closed_date || ticket.created_at;
          
          // Determine who performed the maintenance
          let performedBy = "System";
          if (ticket.assignee) {
            performedBy = `${ticket.assignee.first_name} ${ticket.assignee.last_name}`;
          } else if (ticket.reporter) {
            performedBy = `${ticket.reporter.first_name} ${ticket.reporter.last_name}`;
          }

          // Calculate cost based on actual hours or estimated hours
          let cost = "0.00";
          if (ticket.actual_hours) {
            cost = (ticket.actual_hours * 50).toFixed(2); // Assuming $50/hour rate
          } else if (ticket.estimated_hours) {
            cost = (ticket.estimated_hours * 50).toFixed(2);
          }

          return {
            maintenance_id: ticket.ticket_id,
            ticket_number: ticket.ticket_number,
            title: ticket.title,
            description: ticket.description,
            status: ticket.status,
            priority: ticket.priority?.name || "Medium",
            priority_level: ticket.priority?.level || 3,
            date: maintenanceDate,
            created_date: ticket.created_at,
            due_date: ticket.due_date,
            resolved_date: ticket.resolved_on,
            closed_date: ticket.closed_date,
            performed_by: performedBy,
            assigned_to: ticket.assignee ? `${ticket.assignee.first_name} ${ticket.assignee.last_name}` : null,
            reported_by: ticket.reporter ? `${ticket.reporter.first_name} ${ticket.reporter.last_name}` : null,
            resolution_notes: ticket.resolution_notes,
            estimated_hours: ticket.estimated_hours,
            actual_hours: ticket.actual_hours,
            cost: cost,
            vendor: "Internal", // Default vendor since tickets don't have vendor relationship
            escalation_level: ticket.escalation_level || 0,
            source: ticket.source,
            source_note: ticket.source_note,
          };
        });
      }

      // Prepare additional info
      let additionalInfo = {};
      if (include_additional_info) {
        // Get asset parts for additional info
        const assetParts = await this.assetPartsRepository.findAll({
          where: { asset_id },
          attributes: ["part_type", "manufacturer", "model_number"],
        });

        // Create additional info based on asset type and parts
        additionalInfo = {
          capacity_btu: asset.model?.includes("BTU") ? asset.model : null,
          power_supply: asset.model?.includes("V") ? asset.model : null,
          cooling_area: asset.notes?.includes("m²") ? asset.notes.match(/\d+-\d+ m²/)?.[0] : null,
          energy_rating: asset.condition === "Good" ? "5 Star" : "3 Star",
          refrigerant_type: asset.model?.includes("R32") ? "R32" : "R410A",
          remote_control: asset.notes?.toLowerCase().includes("remote"),
          smart_control_enabled: asset.notes?.toLowerCase().includes("smart"),
          last_service_due: maintenanceHistory.length > 0 
            ? new Date(maintenanceHistory[0].date).toISOString().split('T')[0]
            : null,
        };
      }

      // Format the response
      const result = {
        asset_id: asset.asset_id,
        asset_code: asset.asset_code,
        name: asset.name,
        category_id: asset.category_id,
        serial_number: asset.serial_number,
        model_number: asset.model_number,
        manufacturer: asset.manufacturer,
        purchase_date: asset.purchase_date?.toISOString(),
        warranty_expiry: asset.warranty_expiry?.toISOString(),
        model: asset.model,
        condition: asset.condition,
        warranty: asset.warranty,
        installed_date: asset.installed_date?.toISOString(),
        start_operation_date: asset.start_operation_date?.toISOString(),
        notes: asset.notes,
        assigned_to: asset.assigned ? `${asset.assigned.first_name} ${asset.assigned.last_name}` : null,
        location_id: asset.location?.area_name || asset.location_id,
        vendor_id: asset.vendor_id || "Unknown Vendor",
        status: asset.status,
        current_value: asset.current_value?.toString(),
        created_at: asset.created_at?.toISOString(),
        updated_at: asset.updated_at?.toISOString(),
        maintenance_history: maintenanceHistory,
        additional_info: additionalInfo,
      };

      return new DataResponseDto(
        result,
        true,
        "Detailed asset history retrieved successfully"
      );
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
} 