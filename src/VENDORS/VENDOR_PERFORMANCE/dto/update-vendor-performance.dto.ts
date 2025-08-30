import { PartialType } from "@nestjs/swagger";
import { CreateVendorPerformanceDto } from "./create-vendor-performance.dto";

export class UpdateVendorPerformanceDto extends PartialType(
  CreateVendorPerformanceDto
) {}
