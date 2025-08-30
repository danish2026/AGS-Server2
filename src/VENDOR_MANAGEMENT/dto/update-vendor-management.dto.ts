import { PartialType } from "@nestjs/swagger";
import { CreateVendorManagementDto } from "./create-vendor-management.dto";

export class UpdateVendorManagementDto extends PartialType(CreateVendorManagementDto) {} 