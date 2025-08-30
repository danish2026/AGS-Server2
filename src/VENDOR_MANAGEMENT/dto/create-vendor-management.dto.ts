import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  IsNumber,
  IsDateString,
  Min,
  Max,
  ValidateIf,
} from "class-validator";
import { VendorStatus, VendorType, VendorOrigin, VendorClassification } from "../vendor_management.entity";

export class CreateVendorManagementDto {
  // Basic Information
  @ApiProperty({ example: "Acme Corporation", description: "Company name" })
  @IsString()
  company_name: string;

  @ApiPropertyOptional({ example: "John Doe", description: "Contact person name" })
  @IsString()
  @IsOptional()
  contact_person_name?: string;

  @ApiPropertyOptional({ example: "Sales Manager", description: "Job title of contact person" })
  @IsString()
  @IsOptional()
  job_title?: string;

  @ApiPropertyOptional({ example: "contact@acme.com", description: "Email address" })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: "+966501234567", description: "Phone number" })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ example: "123 Business St, Riyadh, KSA", description: "Address" })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ example: "https://www.acme.com", description: "Company website" })
  @IsString()
  @IsOptional()
  website?: string;

  @ApiPropertyOptional({ example: "Leading provider of MEP services", description: "Description" })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 4, description: "Rating from 1 to 5", minimum: 1, maximum: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  rating?: number;

  // Service Information
  @ApiPropertyOptional({ description: "Service category" })
  @IsString()
  @IsOptional()
  service_category?: string;

  // Vendor Classification
  @ApiPropertyOptional({ 
    enum: VendorClassification, 
    example: VendorClassification.SECONDARY,
    description: "Primary or Secondary vendor classification"
  })
  @IsEnum(VendorClassification)
  @IsOptional()
  vendor_classification?: VendorClassification;

  // Vendor Type and Status
  @ApiPropertyOptional({ 
    enum: VendorType, 
    example: VendorType.LEAD,
    description: "Type of vendor"
  })
  @IsEnum(VendorType)
  @IsOptional()
  vendor_type?: VendorType;

  @ApiPropertyOptional({ 
    enum: VendorStatus, 
    example: VendorStatus.LEAD,
    description: "Status of vendor"
  })
  @IsEnum(VendorStatus)
  @IsOptional()
  status?: VendorStatus;

  // Origin and Documents
  @ApiPropertyOptional({ 
    enum: VendorOrigin, 
    example: VendorOrigin.KSA,
    description: "Vendor origin (KSA or Outside KSA)"
  })
  @IsEnum(VendorOrigin)
  @IsOptional()
  vendor_origin?: VendorOrigin;

  // Document Information for KSA Vendors
  @ApiPropertyOptional({ example: "CR-2023-001", description: "Commercial Registration number" })
  @IsString()
  @IsOptional()
  @ValidateIf(o => o.vendor_origin === VendorOrigin.KSA)
  cr_number?: string;

  @ApiPropertyOptional({ example: "2025-12-31", description: "CR expiry date" })
  @IsDateString()
  @IsOptional()
  @ValidateIf(o => o.vendor_origin === VendorOrigin.KSA)
  cr_expiry_date?: string;

  @ApiPropertyOptional({ example: "VAT-2023-001", description: "VAT number" })
  @IsString()
  @IsOptional()
  @ValidateIf(o => o.vendor_origin === VendorOrigin.KSA)
  vat_number?: string;

  @ApiPropertyOptional({ example: "2025-12-31", description: "VAT expiry date" })
  @IsDateString()
  @IsOptional()
  @ValidateIf(o => o.vendor_origin === VendorOrigin.KSA)
  vat_expiry_date?: string;

  // Document Information for Non-KSA Vendors
  @ApiPropertyOptional({ example: "TL-2023-001", description: "Trading License number" })
  @IsString()
  @IsOptional()
  @ValidateIf(o => o.vendor_origin === VendorOrigin.OUTSIDE_KSA)
  trading_license_number?: string;

  @ApiPropertyOptional({ example: "2025-12-31", description: "Trading License expiry date" })
  @IsDateString()
  @IsOptional()
  @ValidateIf(o => o.vendor_origin === VendorOrigin.OUTSIDE_KSA)
  trading_license_expiry_date?: string;

  @ApiPropertyOptional({ example: "TR-2023-001", description: "Tax Registration number" })
  @IsString()
  @IsOptional()
  @ValidateIf(o => o.vendor_origin === VendorOrigin.OUTSIDE_KSA)
  tax_registration_number?: string;

  @ApiPropertyOptional({ example: "2025-12-31", description: "Tax Registration expiry date" })
  @IsDateString()
  @IsOptional()
  @ValidateIf(o => o.vendor_origin === VendorOrigin.OUTSIDE_KSA)
  tax_registration_expiry_date?: string;

  // Bank Details
  @ApiPropertyOptional({ example: "Saudi National Bank", description: "Bank name" })
  @IsString()
  @IsOptional()
  bank_name?: string;

  @ApiPropertyOptional({ example: "1234567890", description: "Bank account number" })
  @IsString()
  @IsOptional()
  bank_account_number?: string;

  @ApiPropertyOptional({ example: "SNBLSARI", description: "Bank SWIFT code" })
  @IsString()
  @IsOptional()
  bank_swift_code?: string;

  // Additional Documents
  @ApiPropertyOptional({ example: "Company profile document URL", description: "Company profile" })
  @IsString()
  @IsOptional()
  company_profile?: string;

  @ApiPropertyOptional({ example: "Past projects document URL", description: "Past projects" })
  @IsString()
  @IsOptional()
  past_projects?: string;

  @ApiPropertyOptional({ example: "Other documents URL", description: "Other documents" })
  @IsString()
  @IsOptional()
  other_documents?: string;

  // Vendor Manager Assignment
  @ApiPropertyOptional({ description: "Vendor manager user ID" })
  @IsUUID()
  @IsOptional()
  vendor_manager_id?: string;

  @ApiPropertyOptional({ example: "Assigned for better coordination", description: "Reason for vendor manager assignment" })
  @IsString()
  @IsOptional()
  vendor_manager_assignment_reason?: string;

  // Document Validation
  @ApiPropertyOptional({ example: "Documents validated successfully", description: "Validation notes" })
  @IsString()
  @IsOptional()
  validation_notes?: string;
} 