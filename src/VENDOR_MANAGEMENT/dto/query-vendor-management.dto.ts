import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString, IsUUID } from "class-validator";
import { VendorStatus, VendorType, VendorOrigin, VendorClassification } from "../vendor_management.entity";

export class QueryVendorManagementDto {
  @ApiPropertyOptional({ example: 1, description: "Page number" })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ example: 10, description: "Number of items per page" })
  @IsOptional()
  take?: number;

  @ApiPropertyOptional({ description: "Order by field" })
  @IsOptional()
  order?: string;

  @ApiPropertyOptional({ description: "Search term" })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({ 
    enum: VendorStatus, 
    description: "Filter by vendor status" 
  })
  @IsEnum(VendorStatus)
  @IsOptional()
  status?: VendorStatus;

  @ApiPropertyOptional({ 
    enum: VendorType, 
    description: "Filter by vendor type" 
  })
  @IsEnum(VendorType)
  @IsOptional()
  vendor_type?: VendorType;

  @ApiPropertyOptional({ 
    enum: VendorOrigin, 
    description: "Filter by vendor origin" 
  })
  @IsEnum(VendorOrigin)
  @IsOptional()
  vendor_origin?: VendorOrigin;

  @ApiPropertyOptional({ 
    enum: VendorClassification, 
    description: "Filter by vendor classification" 
  })
  @IsEnum(VendorClassification)
  @IsOptional()
  vendor_classification?: VendorClassification;

  @ApiPropertyOptional({ description: "Filter by vendor manager" })
  @IsUUID()
  @IsOptional()
  vendor_manager_id?: string;

  @ApiPropertyOptional({ description: "Filter by service category" })
  @IsString()
  @IsOptional()
  service_category?: string;

  @ApiPropertyOptional({ description: "Filter by approval status" })
  @IsOptional()
  is_approved?: boolean;

  @ApiPropertyOptional({ description: "Filter by suspension status" })
  @IsOptional()
  is_suspended?: boolean;

  @ApiPropertyOptional({ description: "Filter by document validation status" })
  @IsOptional()
  documents_validated?: boolean;
} 