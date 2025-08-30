import { Sequelize } from "sequelize-typescript";
import { AreaCategory } from "../AREA/AREA_CATEGORIES/area_category.entity";
import { AreaType } from "../AREA/AREA_TYPES/area_type.entity";
import { Area } from "../AREA/AREAS/area.entity";
import { Room } from "../AREA/ROOMS/room.entity";
import { AssetCategories } from "../ASSET/ASSET_CATEGORIES/asset_categories.entity";
import { AssetDocuments } from "../ASSET/ASSET_DOCUMENTS/asset_documents.entity";
import { AssetImages } from "../ASSET/ASSET_IMAGES/asset_images.entity";
import { AssetParts } from "../ASSET/ASSET_PARTS/asset_parts.entity";
import { AssetQrCode } from "../ASSET/ASSET_QR_CODE/asset_qr_code.entity";
import { AssetRetirement } from "../ASSET/ASSET_RETIREMENT/asset_retirement.entity";
import { AssetTransfer } from "../ASSET/ASSET_TRANSFER/asset_transfer.entity";
import { AssetPartRequest } from "../ASSET/ASSET_PART_REQUEST/asset_part_request.entity";
import { AssetUsedCount } from "../ASSET/ASSET_USED_COUNT/asset_used_count.entity";
import { AssetHistory } from "../ASSET/ASSET_HISTORY/asset_history.entity";
import { Assets } from "../ASSET/ASSETS/assets.entity";
import { AssetAssignment } from "../asset_assignment/asset_assignment.entity";
import { PartMaintenanceLog } from "../ASSET_PARTS_TABLES/PART_MAINTENANCE_LOG/part_maintenance_log.entity";
import { PartReplacementLog } from "../ASSET_PARTS_TABLES/PART_REPLACEMENT_LOG/part_replacement_log.entity";
import { ContractWarranty } from "../CONTRACT/CONTRACT_WARRANTIES/contract_warranty.entity";
import { Contract } from "../CONTRACT/CONTRACTS/contract.entity";
import { Department } from "../department/department.entity";
import { Employees } from "../EMPLOYEES/employees.entity";
import { Organization } from "../organizations/organization.entity";
import { Permission } from "../PERMISSIONS/permission.entity";
import { RolePermission } from "../ROLE_PERMISSION/role_permission.entity";
import { Roles } from "../ROLES/roles.entity";
import { SlotBooking } from "../SLOT_BOOKING/BOOKING_SLOT/slot-booking.entity";
import { Slot } from "../SLOT_BOOKING/SLOT/slot.entity";
import { EscalationRules } from "../TICKETS/ESCALATION_RULES/escalation_rules.entity";
import { IssueCategories } from "../TICKETS/ISSUE_CATEGORIES/issue_categories.entity";
import { Priorities } from "../TICKETS/PRIORITIES/priorities.entity";
import { SlaPolicies } from "../TICKETS/SLA_POLICIES/sla_policies.entity";
import { Tickets } from "../TICKETS/TICKET/tickets.entity";
import { TicketAttachments } from "../TICKETS/TICKET_ATTACHMENTS/ticket_attachments.entity";
import { TicketComments } from "../TICKETS/TICKET_COMMENTS/ticket_comments.entity";
import { TicketHistory } from "../TICKETS/TICKET_HISTORY/ticket_history.entity";
import { TicketQueue } from "../TICKETS/TICKET_QUEUE/ticket_queue.entity";
import { TicketSlaTracking } from "../TICKETS/TICKET_SLA_TRACKING/ticket_sla_tracking.entity";
import { TicketWatchers } from "../TICKETS/TICKET_WATCHERS/ticket_watchers";
import { Users } from "../USERS/users.entity";
import { AssetVendor } from "../VENDORS/VENDOR/asset_vendor.entity";
import { Vendor } from "../VENDORS/VENDOR/vendors.entity";
import { VendorCategories } from "../VENDORS/VENDOR_CATEGORIES/vendor_categories.entity";
import { VendorPerformance } from "../VENDORS/VENDOR_PERFORMANCE/vendor_performance.entity";
import { VendorManagement } from "../VENDOR_MANAGEMENT/vendor_management.entity";
import { StudentDetails } from "../STUDENT_DETAILS/student_details.entity";
import { ConfigService } from "./../shared/config/config.service";
import { DateTrendLog } from "../SLOT_BOOKING/DATE_TREND_LOG/date_trend_log.entity";
import { SlotBookingFeedback } from "../SLOT_BOOKING/SLOT_BOOKING_FEEDBACK/slot-booking-feedback.entity";
import { AssetMovementHistory } from "../asset-movement-history/asset-movement-history.entity";
import { AuditLog } from "../audit_log/audit_log_entity";

export const databaseProviders = [
  {
    provide: "SEQUELIZE",
    useFactory: async (configService: ConfigService) => {
      const dbConfig: any = configService.sequelizeOrmConfig;
      const sequelizeOptions = {
        ...dbConfig,
        sync: {
          force: false,
          alter: false,
        },
        logging: false,
        define: {
          timestamps: true,
          freezeTableName: true,
          underscored: true,
        },
        pool: {
          max: 5,
          min: 0,
          acquire: 50000,
          idle: 10000,
        },
      };

      const sequelize = new Sequelize(sequelizeOptions);
      sequelize.addModels([
        // Vendors & Users
        Vendor,
        VendorPerformance,
        VendorCategories,
        VendorManagement,
        Users,
        Employees,
        AssetVendor,

        // Contract Management
        Contract,
        ContractWarranty,

        // Roles & Permissions
        Roles,
        Permission,
        RolePermission,

        // Assets
        AssetParts,
        AssetImages,
        AssetQrCode,
        AssetCategories,
        AssetDocuments,
        AssetTransfer,
        Assets,
        AssetAssignment,
        AssetRetirement,
        AssetPartRequest,
        AssetUsedCount,
        AssetHistory,
        AssetMovementHistory,

        // Asset Parts Tables
        PartReplacementLog,
        PartMaintenanceLog,

        // Departments & Organizations
        Department,
        Organization,

        // Areas
        Area,
        AreaCategory,
        AreaType,
        Room,

        // Tickets
        Tickets,
        TicketAttachments,
        TicketComments,
        IssueCategories,
        Priorities,
        SlaPolicies,
        EscalationRules,
        TicketHistory,
        TicketWatchers,
        TicketSlaTracking,
        TicketQueue,

        //SLOT BOOKING
        Slot,
        SlotBooking,
        StudentDetails,
        DateTrendLog,
        SlotBookingFeedback,
        AuditLog,
      ]);

      // if (process.env.SKIP_DB_SYNC !== "true") {
      //   try {
      //     await sequelize.sync();
      //     console.log("Database synchronized successfully");
      //   } catch (error) {
      //     console.error("Database sync failed:", error.message);
      //     throw error;
      //   }
      // }

      return sequelize;
    },
    inject: [ConfigService],
  },
];
