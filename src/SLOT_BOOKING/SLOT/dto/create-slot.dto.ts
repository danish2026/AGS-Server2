import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateSlotDto {
  @ApiProperty({
    description: "Start time of the slot (ISO 8601 time string)",
    example: "09:00",
  })
  @IsString()
  @IsNotEmpty()
  start_time: string;

  @ApiProperty({
    description: "End time of the slot (ISO 8601 time string)",
    example: "17:00",
  })
  @IsString()
  @IsNotEmpty()
  end_time: string;

  @ApiProperty({
    description: "Duration of the slot in minutes",
    example: 60,
    required: false,
  })
  @IsNotEmpty()
  duration: number;

  @ApiProperty({
    description: "Total capacity of the slot",
    example: 10,
    required: false,
  })
  total_capacity?: string;

  @ApiProperty({
    description: "Number of slots allocated for change",
    example: 2,
    required: false,
  })
  allocated_for_change?: string;

  @ApiProperty({
    description: "Number of times the slot has been rescheduled",
    example: 0,
    required: false,
  })
  reschedule_count?: string;

  @ApiProperty({
    description: "Date for the slot (ISO 8601 date string)",
    example: "2024-06-01",
  })
  date: string;
}

export class CreateSlotArrayDto {
  @ApiProperty({
    description: "Array of slots to create",
    type: [CreateSlotDto],
    example: [
      {
        start_time: "09:00",
        end_time: "10:00",
        duration: 60,
        date: "2024-06-01"
      },
      {
        start_time: "10:00",
        end_time: "11:00",
        duration: 60,
        date: "2024-06-01"
      }
    ]
  })
  slots: any[];
}


