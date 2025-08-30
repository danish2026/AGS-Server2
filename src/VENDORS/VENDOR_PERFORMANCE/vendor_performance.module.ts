import { Module } from "@nestjs/common";
import { VendorPerformanceController } from "./vendor_performance.controller";
import { VendorPerformanceProviders } from "./vendor_performance.provider";
import { VendorPerformanceService } from "./vendor_performance.service";

@Module({
  providers: [VendorPerformanceService, ...VendorPerformanceProviders],
  controllers: [VendorPerformanceController],
  exports: [VendorPerformanceService],
})
export class VendorPerformanceModule {}
