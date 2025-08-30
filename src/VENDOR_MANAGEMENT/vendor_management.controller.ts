import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
// import { PermissionsGuard } from "../shared/guards/auth.guard";
import { CreateVendorManagementDto } from "./dto/create-vendor-management.dto";
import { QueryVendorManagementDto } from "./dto/query-vendor-management.dto";
import { UpdateVendorManagementDto } from "./dto/update-vendor-management.dto";
import { VendorManagementService } from "./vendor_management.service";
import { VendorStatus } from "./vendor_management.entity";

@ApiTags("Vendor Management")
@Controller("vendor-management")
@ApiBearerAuth()
// @UseGuards(PermissionsGuard)
export class VendorManagementController {
  constructor(private readonly vendorManagementService: VendorManagementService) {}

  @Post()
  @ApiOperation({ summary: "Create a new vendor management record" })
  create(@Body() createVendorManagementDto: CreateVendorManagementDto, @Request() req) {
    // Get employee_id from the user's employee relationship or use null for now
    const employeeId = req.user?.employees?.employee_id || req.user?.user_id || null;
    return this.vendorManagementService.create(createVendorManagementDto, employeeId);
  }

  @Get()
  @ApiOperation({ summary: "Get all vendor management records with pagination and filtering" })
  findAll(@Query() query: QueryVendorManagementDto) {
    return this.vendorManagementService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get vendor management record by ID" })
  findOne(@Param("id") id: string) {
    return this.vendorManagementService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update vendor management record by ID" })
  update(
    @Param("id") id: string,
    @Body() updateVendorManagementDto: UpdateVendorManagementDto,
    @Request() req
  ) {
    // Get employee_id from the user's employee relationship or use null for now
    const employeeId = req.user?.employees?.employee_id || req.user?.user_id || null;
    return this.vendorManagementService.update(id, updateVendorManagementDto, employeeId);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete vendor management record by ID" })
  remove(@Param("id") id: string) {
    return this.vendorManagementService.remove(id);
  }

  // Additional business logic endpoints

  @Post(":id/approve")
  @ApiOperation({ summary: "Approve a vendor" })
  approveVendor(@Param("id") id: string, @Request() req) {
    // Get employee_id from the user's employee relationship or use null for now
    const employeeId = req.user?.employees?.employee_id || req.user?.user_id || null;
    return this.vendorManagementService.approveVendor(id, employeeId);
  }

  @Post(":id/suspend")
  @ApiOperation({ summary: "Suspend a vendor" })
  suspendVendor(
    @Param("id") id: string,
    @Body() body: { reason: string },
    @Request() req
  ) {
    // Get employee_id from the user's employee relationship or use null for now
    const employeeId = req.user?.employees?.employee_id || req.user?.user_id || null;
    return this.vendorManagementService.suspendVendor(id, body.reason, employeeId);
  }

  @Post(":id/reactivate")
  @ApiOperation({ summary: "Reactivate a suspended vendor" })
  reactivateVendor(@Param("id") id: string, @Request() req) {
    // Get employee_id from the user's employee relationship or use null for now
    const employeeId = req.user?.employees?.employee_id || req.user?.user_id || null;
    return this.vendorManagementService.reactivateVendor(id, employeeId);
  }

  @Post(":id/convert-to-qualified")
  @ApiOperation({ summary: "Convert a vendor lead to qualified vendor" })
  convertLeadToQualified(
    @Param("id") id: string,
    @Body() qualificationData: any,
    @Request() req
  ) {
    // Get employee_id from the user's employee relationship or use null for now
    const employeeId = req.user?.employees?.employee_id || req.user?.user_id || null;
    return this.vendorManagementService.convertLeadToQualified(id, qualificationData, employeeId);
  }

  @Get("status/:status")
  @ApiOperation({ summary: "Get vendors by status" })
  getVendorsByStatus(@Param("status") status: VendorStatus) {
    return this.vendorManagementService.getVendorsByStatus(status);
  }

  @Get("manager/:managerId")
  @ApiOperation({ summary: "Get vendors by manager ID" })
  getVendorsByManager(@Param("managerId") managerId: string) {
    return this.vendorManagementService.getVendorsByManager(managerId);
  }

  @Get("expiring-documents/:days")
  @ApiOperation({ summary: "Get vendors with expiring documents within specified days" })
  getExpiringDocuments(@Param("days") days: string) {
    const daysThreshold = parseInt(days) || 30;
    return this.vendorManagementService.getExpiringDocuments(daysThreshold);
  }

  // Convenience endpoints for different vendor types
  @Get("type/qualified")
  @ApiOperation({ summary: "Get all qualified vendors" })
  getQualifiedVendors() {
    return this.vendorManagementService.getVendorsByStatus(VendorStatus.ACTIVE_COMPLIANT);
  }

  @Get("type/leads")
  @ApiOperation({ summary: "Get all vendor leads" })
  getVendorLeads() {
    return this.vendorManagementService.getVendorsByStatus(VendorStatus.LEAD);
  }

  @Get("type/suspended")
  @ApiOperation({ summary: "Get all suspended vendors" })
  getSuspendedVendors() {
    return this.vendorManagementService.getVendorsByStatus(VendorStatus.SUSPENDED);
  }

  @Get("type/pending-approval")
  @ApiOperation({ summary: "Get all vendors pending approval" })
  getPendingApprovalVendors() {
    return this.vendorManagementService.getVendorsByStatus(VendorStatus.PENDING_APPROVAL);
  }
} 