import { Module } from "@nestjs/common";
import { slotBookingProvider } from "../BOOKING_SLOT/slot-booking.provider";
import { AnalyticsReportService } from "./analytics-report.service";
import { AnalyticsController } from "./analytics-report.controller";
import { DateTrendLogModule } from "../DATE_TREND_LOG/date_trend_log.module";
import { DatabaseModule } from "../../database/database.module";
import { SlotBookingModule } from "../BOOKING_SLOT/slot-booking.module";

@Module({
  imports: [DatabaseModule, DateTrendLogModule, SlotBookingModule],
  providers: [AnalyticsReportService],
  controllers: [AnalyticsController],
  exports: [AnalyticsReportService],
})
export class AnalyticsModule {}
