import { ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { CreateSlotBookingFeedbackDto } from "./slot-booking-feedback-create.dto";
import { FeedbackStatus } from "../slot-booking-feedback.entity";

export class UpdateSlotBookingFeedbackDto extends PartialType(
  CreateSlotBookingFeedbackDto
) {
  @ApiPropertyOptional({
    description: "Feedback status",
    enum: FeedbackStatus,
    example: FeedbackStatus.REVIEWED,
  })
  @IsOptional()
  @IsEnum(FeedbackStatus)
  status?: FeedbackStatus;
}
