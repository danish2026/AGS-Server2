import { DateTrendLog } from "../DATE_TREND_LOG/date_trend_log.entity";
import { SlotBooking } from "./slot-booking.entity";

export const slotBookingProvider = [
  {
    provide: "SlotBookingRepository",
    useValue: SlotBooking,
  },
  {
    provide: "DateTrendLog",
    useValue: DateTrendLog,
  },
];
