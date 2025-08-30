import { CacheModule } from "@nestjs/cache-manager";
import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { ScheduleModule } from "@nestjs/schedule";
import { AreaModule } from "./AREA/AREAS/area.module";
import { AreaCategoryModule } from "./AREA/AREA_CATEGORIES/area_category.module";
import { AreaTypeModule } from "./AREA/AREA_TYPES/area_type.module";
import { RoomModule } from "./AREA/ROOMS/room.module";
import { AssetsModule } from "./ASSET/ASSETS/assets.module";
import { AssetCategoriesModule } from "./ASSET/ASSET_CATEGORIES/asset_categories.module";
import { AssetDocumentsModule } from "./ASSET/ASSET_DOCUMENTS/asset_documents.module";
import { AssetImagesModule } from "./ASSET/ASSET_IMAGES/asset_images.module";
import { AssetPartsModule } from "./ASSET/ASSET_PARTS/asset_parts.module";
import { AssetQrCodeModule } from "./ASSET/ASSET_QR_CODE/asset_qr_code.module";
import { AssetRetirementModule } from "./ASSET/ASSET_RETIREMENT/asset_retirement.module";
import { AssetTransferModule } from "./ASSET/ASSET_TRANSFER/asset_transfer.module";
import { AssetPartRequestModule } from "./ASSET/ASSET_PART_REQUEST/asset_part_request.module";
import { AssetUsedCountModule } from "./ASSET/ASSET_USED_COUNT/asset_used_count.module";
import { AssetHistoryModule } from "./ASSET/ASSET_HISTORY/asset_history.module";
import { PartMaintenanceLogModule } from "./ASSET_PARTS_TABLES/PART_MAINTENANCE_LOG/part_maintenance_log.module";
import { PartReplacementLogModule } from "./ASSET_PARTS_TABLES/PART_REPLACEMENT_LOG/part_replacement_log.module";
import { AuthModule } from "./AUTH/auth.module";
import { ContractModule } from "./CONTRACT/CONTRACTS/contract.module";
import { ContractWarrantyModule } from "./CONTRACT/CONTRACT_WARRANTIES/contract_warranty.module";
import { EmployeesModule } from "./EMPLOYEES/employees.module";
import { FirebaseModule } from "./FIREBASE/firebase.module";
import { NestJwtModule } from "./JWT_MODULE/jwt.module";
import { PermissionModule } from "./PERMISSIONS/permission.module";
import { RolesModule } from "./ROLES/roles.module";
import { RolePermissionModule } from "./ROLE_PERMISSION/role_permission.module";
import { SlotModule } from "./SLOT_BOOKING/SLOT/slot.module";
import { EscalationRulesModule } from "./TICKETS/ESCALATION_RULES/escalation_rules.module";
import { IssueCategoriesModule } from "./TICKETS/ISSUE_CATEGORIES/issue_categories.module";
import { PrioritiesModule } from "./TICKETS/PRIORITIES/priorities.module";
import { SlaPoliciesModule } from "./TICKETS/SLA_POLICIES/sla_policies.module";
import { TicketsModule } from "./TICKETS/TICKET/tickets.module";
import { TicketAttachmentsModule } from "./TICKETS/TICKET_ATTACHMENTS/ticket_attachments.module";
import { TicketCommentsModule } from "./TICKETS/TICKET_COMMENTS/ticket_comments.module";
import { TicketHistoryModule } from "./TICKETS/TICKET_HISTORY/ticket_history.module";
import { TicketSlaTrackingModule } from "./TICKETS/TICKET_SLA_TRACKING/ticket_sla_tracking.module";
import { TicketWatchersModule } from "./TICKETS/TICKET_WATCHERS/ticket_watchers.module";
import { UploadModule } from "./UPLOADS/upload.module";
import { UsersModule } from "./USERS/users.module";
import { VendorsModule } from "./VENDORS/VENDOR/vendors.module";
import { VendorCategoriesModule } from "./VENDORS/VENDOR_CATEGORIES/vendor_categories.module";
import { VendorManagementModule } from "./VENDOR_MANAGEMENT/vendor_management.module";
import { VendorPerformanceModule } from "./VENDORS/VENDOR_PERFORMANCE/vendor_performance.module";
import { AssetAssignmentModule } from "./asset_assignment/asset_assignment.module";
import { DatabaseModule } from "./database/database.module";
import { DepartmentModule } from "./department/department.module";
import { OrganizationsModule } from "./organizations/organizations.module";
import { SharedModule } from "./shared/shared.module";
import { SlotBookingModule } from "./SLOT_BOOKING/BOOKING_SLOT/slot-booking.module";
import { StudentDetailsModule } from "./STUDENT_DETAILS/student_details.module";
import { SlotBookingFeedbackModule } from "./SLOT_BOOKING/SLOT_BOOKING_FEEDBACK/slot-booking-feedback.module";
import { DateTrendLogModule } from "./SLOT_BOOKING/DATE_TREND_LOG/date_trend_log.module";
import { AssetMovementHistoryModule } from "./asset-movement-history/asset-movement-history.module";
import { AuditLogModule } from "./audit_log/audit_log_module";
import { AuditLoggingService } from "./audit_log/audit_logging_service";

@Module({
  imports: [
    AuditLogModule,
    // Core/Configuration Modules
    NestJwtModule,
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || "your-default-secret",
      signOptions: { expiresIn: process.env.JWT_EXPIRY || "1h" },
    }),
    ScheduleModule.forRoot(),
    CacheModule.register({ isGlobal: true }),
    DatabaseModule,
    SharedModule,

    // Authentication & User Management
    AuthModule,
    UsersModule,

    // Employee Management
    EmployeesModule,

    // Asset Management
    AssetsModule,
    AssetCategoriesModule,
    AssetDocumentsModule,
    AssetTransferModule,
    AssetQrCodeModule,
    AssetPartsModule,
    PartReplacementLogModule,
    PartMaintenanceLogModule,
    AssetImagesModule,
    AssetAssignmentModule,
    AssetRetirementModule,
    AssetPartRequestModule,
    AssetUsedCountModule,
    AssetHistoryModule,
    AssetMovementHistoryModule,

    // Role & Permission Management
    RolesModule,
    PermissionModule,
    RolePermissionModule,

    // File Upload
    UploadModule,

    // Vendor Management
    VendorsModule,
    VendorPerformanceModule,
    VendorCategoriesModule,
    VendorManagementModule,

    // Contract Management
    ContractModule,
    ContractWarrantyModule,

    // Department Management
    DepartmentModule,

    // Area & Room Management
    AreaCategoryModule,
    AreaTypeModule,
    AreaModule,
    RoomModule,

    // Organization Management
    OrganizationsModule,

    // Ticket Management
    TicketsModule,
    TicketAttachmentsModule,
    TicketCommentsModule,
    IssueCategoriesModule,
    PrioritiesModule,
    SlaPoliciesModule,
    EscalationRulesModule,
    TicketHistoryModule,
    TicketWatchersModule,
    TicketSlaTrackingModule,

    // Firebase Module
    FirebaseModule,

    //SLOT BOOKING
    SlotModule,
    SlotBookingModule,
    StudentDetailsModule,
    SlotBookingFeedbackModule,
    DateTrendLogModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuditLoggingService).forRoutes("*");
  }
}
