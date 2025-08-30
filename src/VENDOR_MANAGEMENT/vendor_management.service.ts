import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { CreateVendorManagementDto } from "./dto/create-vendor-management.dto";
import { QueryVendorManagementDto } from "./dto/query-vendor-management.dto";
import { UpdateVendorManagementDto } from "./dto/update-vendor-management.dto";
import { VendorManagement, VendorStatus, VendorType, VendorClassification } from "./vendor_management.entity";

@Injectable()
export class VendorManagementService {
  constructor(
    @Inject("VendorManagementRepository")
    private readonly vendorManagementRepository: typeof VendorManagement
  ) {}

  private async validateEmployeeExists(employeeId: string): Promise<boolean> {
    if (!employeeId) return false;
    
    try {
      const employee = await require("../EMPLOYEES/employees.entity").Employees.findByPk(employeeId);
      return !!employee;
    } catch (error) {
      return false;
    }
  }

  private async findDefaultSystemEmployee(): Promise<string | null> {
    try {
      const defaultEmployee = await require("../EMPLOYEES/employees.entity").Employees.findOne({
        where: {
          isSystemUser: true,
          is_active: true
        },
        order: [['created_at', 'ASC']] // Get the first system user created
      });
      
      return defaultEmployee ? defaultEmployee.employee_id : null;
    } catch (error) {
      return null;
    }
  }

  async create(createVendorManagementDto: CreateVendorManagementDto, employeeId: string | null): Promise<VendorManagement> {
    try {
      // Validate vendor_manager_id if provided
      if (createVendorManagementDto.vendor_manager_id) {
        const managerExists = await this.validateEmployeeExists(createVendorManagementDto.vendor_manager_id);
        if (!managerExists) {
          throw new BadRequestException(`Vendor manager with ID ${createVendorManagementDto.vendor_manager_id} does not exist`);
        }
      }

      // Validate employeeId if it will be used as vendor_manager_id
      let vendorManagerId = createVendorManagementDto.vendor_manager_id;
      if (!vendorManagerId && employeeId) {
        const employeeExists = await this.validateEmployeeExists(employeeId);
        if (!employeeExists) {
          throw new BadRequestException(`Employee with ID ${employeeId} does not exist`);
        }
        vendorManagerId = employeeId;
      }

      // Validate created_by employee
      let createdByEmployeeId = null;
      if (employeeId) {
        const creatorExists = await this.validateEmployeeExists(employeeId);
        if (!creatorExists) {
          throw new BadRequestException(`Creator employee with ID ${employeeId} does not exist`);
        }
        createdByEmployeeId = employeeId;
      } else {
        // Try to find a default system employee if no employeeId is provided
        createdByEmployeeId = await this.findDefaultSystemEmployee();
        // If no default employee found, created_by will remain null (which is now allowed)
      }

      // Convert date strings to Date objects
      const vendorData = {
        ...createVendorManagementDto,
        created_by: createdByEmployeeId,
        vendor_manager_id: vendorManagerId,
        vendor_manager_assigned_date: vendorManagerId ? new Date() : null,
        cr_expiry_date: createVendorManagementDto.cr_expiry_date ? new Date(createVendorManagementDto.cr_expiry_date) : null,
        vat_expiry_date: createVendorManagementDto.vat_expiry_date ? new Date(createVendorManagementDto.vat_expiry_date) : null,
        trading_license_expiry_date: createVendorManagementDto.trading_license_expiry_date ? new Date(createVendorManagementDto.trading_license_expiry_date) : null,
        tax_registration_expiry_date: createVendorManagementDto.tax_registration_expiry_date ? new Date(createVendorManagementDto.tax_registration_expiry_date) : null,
      };

      // Set status based on vendor type
      if (createVendorManagementDto.vendor_type === VendorType.LEAD) {
        vendorData.status = VendorStatus.LEAD;
      } else if (createVendorManagementDto.vendor_type === VendorType.QUALIFIED) {
        vendorData.status = VendorStatus.PENDING_APPROVAL;
      }

      const vendor = await this.vendorManagementRepository.create(vendorData);
      return vendor;
    } catch (error) {
      if (
        error.name === "SequelizeValidationError" ||
        error.name === "SequelizeUniqueConstraintError"
      ) {
        const messages = error.errors?.map((e: any) => e.message) || [
          error.message,
        ];
        throw new BadRequestException(messages);
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async findAll(query: QueryVendorManagementDto) {
    try {
      // Parse pagination params with defaults
      const page = Number(query.page) > 0 ? Number(query.page) : 1;
      const take = Number(query.take) > 0 ? Number(query.take) : 10;
      const skip = (page - 1) * take;
      const order = query.order || "created_at";
      const search = query.search;

      // Remove pagination and search params from filters
      const filters = { ...query };
      delete filters.page;
      delete filters.take;
      delete filters.order;
      delete filters.search;

      const where: any = { ...filters };
      if (search) {
        where[Op.or] = [
          { company_name: { [Op.iLike]: `%${search}%` } },
          { contact_person_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { service_category: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.vendorManagementRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [[order, "DESC"]],
          include: [
            {
              model: require("../EMPLOYEES/employees.entity").Employees,
              as: "vendor_manager",
              attributes: ["employee_id", "first_name", "last_name", "email"],
            },
            {
              model: require("../EMPLOYEES/employees.entity").Employees,
              as: "creator",
              attributes: ["employee_id", "first_name", "last_name", "email"],
            },
            {
              model: require("../EMPLOYEES/employees.entity").Employees,
              as: "approver",
              attributes: ["employee_id", "first_name", "last_name", "email"],
            },
          ],
        });

      return {
        data,
        success: true,
        message: "Vendor management records retrieved successfully",
        totalItems,
        page,
        take,
        skip,
        pageCount: Math.ceil(totalItems / take),
      };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: string): Promise<VendorManagement> {
    try {
      const vendor = await this.vendorManagementRepository.findByPk(id, {
        include: [
          {
            model: require("../EMPLOYEES/employees.entity").Employees,
            as: "vendor_manager",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
          {
            model: require("../EMPLOYEES/employees.entity").Employees,
            as: "creator",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
          {
            model: require("../EMPLOYEES/employees.entity").Employees,
            as: "approver",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
        ],
      });

      if (!vendor) {
        throw new NotFoundException(`Vendor management record with ID ${id} not found`);
      }

      return vendor;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async update(id: string, updateVendorManagementDto: UpdateVendorManagementDto, employeeId: string | null): Promise<VendorManagement> {
    try {
      const vendor = await this.findOne(id);

      // Validate vendor_manager_id if provided
      if (updateVendorManagementDto.vendor_manager_id) {
        const managerExists = await this.validateEmployeeExists(updateVendorManagementDto.vendor_manager_id);
        if (!managerExists) {
          throw new BadRequestException(`Vendor manager with ID ${updateVendorManagementDto.vendor_manager_id} does not exist`);
        }
      }

      // Validate updated_by employee if provided
      if (employeeId) {
        const updaterExists = await this.validateEmployeeExists(employeeId);
        if (!updaterExists) {
          throw new BadRequestException(`Updater employee with ID ${employeeId} does not exist`);
        }
      }

      // Check if vendor is being converted from lead to qualified
      if (vendor.vendor_type === VendorType.LEAD && updateVendorManagementDto.vendor_type === VendorType.QUALIFIED) {
        // Validate required fields for qualification
        if (!updateVendorManagementDto.vendor_origin) {
          throw new BadRequestException("Vendor origin is required for qualification");
        }
        
        if (updateVendorManagementDto.vendor_origin === 'ksa') {
          if (!updateVendorManagementDto.cr_number || !updateVendorManagementDto.vat_number) {
            throw new BadRequestException("CR number and VAT number are required for KSA vendors");
          }
        } else {
          if (!updateVendorManagementDto.trading_license_number || !updateVendorManagementDto.tax_registration_number) {
            throw new BadRequestException("Trading license and tax registration are required for non-KSA vendors");
          }
        }

        updateVendorManagementDto.status = VendorStatus.PENDING_APPROVAL;
      }

      // Auto-promote to primary if linked to service contract
      if (updateVendorManagementDto.vendor_classification === VendorClassification.PRIMARY) {
        // This would typically check for service contract linkage
        // For now, we'll just update the classification
      }

      // Convert date strings to Date objects for update
      const updateData = {
        ...updateVendorManagementDto,
        updated_by: employeeId || undefined,
        cr_expiry_date: updateVendorManagementDto.cr_expiry_date ? new Date(updateVendorManagementDto.cr_expiry_date) : undefined,
        vat_expiry_date: updateVendorManagementDto.vat_expiry_date ? new Date(updateVendorManagementDto.vat_expiry_date) : undefined,
        trading_license_expiry_date: updateVendorManagementDto.trading_license_expiry_date ? new Date(updateVendorManagementDto.trading_license_expiry_date) : undefined,
        tax_registration_expiry_date: updateVendorManagementDto.tax_registration_expiry_date ? new Date(updateVendorManagementDto.tax_registration_expiry_date) : undefined,
      };

      const updatedVendor = await vendor.update(updateData);

      return updatedVendor;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const vendor = await this.findOne(id);
      await vendor.destroy();
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async approveVendor(id: string, employeeId: string | null): Promise<VendorManagement> {
    try {
      const vendor = await this.findOne(id);
      
      if (vendor.is_approved) {
        throw new BadRequestException("Vendor is already approved");
      }

      if (vendor.status !== VendorStatus.PENDING_APPROVAL) {
        throw new BadRequestException("Only vendors with pending approval status can be approved");
      }

      // Validate approved_by employee if provided
      if (employeeId) {
        const approverExists = await this.validateEmployeeExists(employeeId);
        if (!approverExists) {
          throw new BadRequestException(`Approver employee with ID ${employeeId} does not exist`);
        }
      }

      const updatedVendor = await vendor.update({
        is_approved: true,
        approval_date: new Date(),
        approved_by: employeeId || undefined,
        status: VendorStatus.ACTIVE_COMPLIANT,
        vendor_type: VendorType.QUALIFIED,
      });

      return updatedVendor;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async suspendVendor(id: string, reason: string, employeeId: string | null): Promise<VendorManagement> {
    try {
      const vendor = await this.findOne(id);
      
      if (vendor.is_suspended) {
        throw new BadRequestException("Vendor is already suspended");
      }

      // Validate suspended_by employee if provided
      if (employeeId) {
        const suspenderExists = await this.validateEmployeeExists(employeeId);
        if (!suspenderExists) {
          throw new BadRequestException(`Suspender employee with ID ${employeeId} does not exist`);
        }
      }

      const updatedVendor = await vendor.update({
        is_suspended: true,
        suspended_date: new Date(),
        suspension_reason: reason,
        suspended_by: employeeId || undefined,
        status: VendorStatus.SUSPENDED,
        vendor_type: VendorType.SUSPENDED,
      });

      return updatedVendor;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async reactivateVendor(id: string, employeeId: string | null): Promise<VendorManagement> {
    try {
      const vendor = await this.findOne(id);
      
      if (!vendor.is_suspended) {
        throw new BadRequestException("Vendor is not suspended");
      }

      // Validate updated_by employee if provided
      if (employeeId) {
        const updaterExists = await this.validateEmployeeExists(employeeId);
        if (!updaterExists) {
          throw new BadRequestException(`Updater employee with ID ${employeeId} does not exist`);
        }
      }

      const updatedVendor = await vendor.update({
        is_suspended: false,
        suspended_date: null,
        suspension_reason: null,
        suspended_by: null,
        status: VendorStatus.ACTIVE_COMPLIANT,
        vendor_type: VendorType.QUALIFIED,
        updated_by: employeeId || undefined,
      });

      return updatedVendor;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async convertLeadToQualified(id: string, qualificationData: any, employeeId: string | null): Promise<VendorManagement> {
    try {
      const vendor = await this.findOne(id);
      
      if (vendor.vendor_type !== VendorType.LEAD) {
        throw new BadRequestException("Only vendor leads can be converted to qualified vendors");
      }

      // Validate updated_by employee if provided
      if (employeeId) {
        const updaterExists = await this.validateEmployeeExists(employeeId);
        if (!updaterExists) {
          throw new BadRequestException(`Updater employee with ID ${employeeId} does not exist`);
        }
      }

      const updatedVendor = await vendor.update({
        ...qualificationData,
        vendor_type: VendorType.QUALIFIED,
        status: VendorStatus.PENDING_APPROVAL,
        updated_by: employeeId || undefined,
      });

      return updatedVendor;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async getVendorsByStatus(status: VendorStatus) {
    try {
      const vendors = await this.vendorManagementRepository.findAll({
        where: { status },
        include: [
          {
            model: require("../EMPLOYEES/employees.entity").Employees,
            as: "vendor_manager",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
        ],
      });

      return vendors;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getVendorsByManager(managerId: string) {
    try {
      const vendors = await this.vendorManagementRepository.findAll({
        where: { vendor_manager_id: managerId },
        include: [
          {
            model: require("../EMPLOYEES/employees.entity").Employees,
            as: "vendor_manager",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
        ],
      });

      return vendors;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getExpiringDocuments(daysThreshold: number = 30) {
    try {
      const thresholdDate = new Date();
      thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

      const vendors = await this.vendorManagementRepository.findAll({
        where: {
          [Op.or]: [
            { cr_expiry_date: { [Op.lte]: thresholdDate } },
            { vat_expiry_date: { [Op.lte]: thresholdDate } },
            { trading_license_expiry_date: { [Op.lte]: thresholdDate } },
            { tax_registration_expiry_date: { [Op.lte]: thresholdDate } },
          ],
          vendor_type: VendorType.QUALIFIED,
          is_suspended: false,
        },
        include: [
          {
            model: require("../EMPLOYEES/employees.entity").Employees,
            as: "vendor_manager",
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
        ],
      });

      return vendors;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
} 