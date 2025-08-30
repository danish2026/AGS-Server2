import { Module } from "@nestjs/common";
import { SlotBookingFeedbackController } from "./slot-booking-feedback.controller";
import { slotBookingFeedbackProvider } from "./slot-booking-feedback.provider";
import { SlotBookingFeedbackService } from "./slot-booking-feedback.service";

@Module({
  imports: [],
  controllers: [SlotBookingFeedbackController],
  providers: [SlotBookingFeedbackService, ...slotBookingFeedbackProvider],
  exports: [SlotBookingFeedbackService],
})
export class SlotBookingFeedbackModule {}
