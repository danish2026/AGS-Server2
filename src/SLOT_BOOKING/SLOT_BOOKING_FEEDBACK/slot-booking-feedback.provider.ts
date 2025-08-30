import { SlotBookingFeedback } from "./slot-booking-feedback.entity";

export const slotBookingFeedbackProvider = [
  {
    provide: "SlotBookingFeedbackRepository",
    useValue: SlotBookingFeedback,
  },
];
