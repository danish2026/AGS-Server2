import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { SlotBookingController } from "./slot-booking.controller";
import { slotBookingProvider } from "./slot-booking.provider";
import { SlotBookingService } from "./slot-booking.service";
import { EmailModule } from "../../EMAIL_SERVICE/email.module";
import { SlotModule } from "../SLOT/slot.module";

@Module({
  imports: [DatabaseModule, EmailModule, SlotModule],
  controllers: [SlotBookingController],
  providers: [SlotBookingService, ...slotBookingProvider],
  exports: [SlotBookingService],
})
export class SlotBookingModule {}
