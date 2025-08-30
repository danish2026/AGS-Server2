import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class AnalyticsQueryDto {
  @ApiProperty({
    description: 'Start date for analytics data (YYYY-MM-DD)',
    example: '2025-08-01',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
    description: 'End date for analytics data (YYYY-MM-DD)',
    example: '2025-08-31',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class FirstDatePickedDto {
  @ApiProperty({ description: 'The date most frequently picked first' })
  date: string;

  @ApiProperty({ description: 'Number of clicks for the date' })
  clicks: number;
}

export class SlotPickedDto {
  @ApiProperty({ description: 'Slot ID' })
  slotId: string;

  @ApiProperty({ description: 'Date of the slot' })
  date: string;

  @ApiProperty({ description: 'Start time of the slot' })
  startTime: string;

  @ApiProperty({ description: 'Number of bookings for the slot' })
  count: number;
}

export class PreferredDayDto {
  @ApiProperty({ description: 'Day of the week' })
  day: string;

  @ApiProperty({ description: 'Number of clicks for the day' })
  clicks: number;
}

export class PeakSelectionTimeDto {
  @ApiProperty({ description: 'Hour of the day (0-23)' })
  hour: number;

  @ApiProperty({ description: 'Number of clicks during this hour' })
  clicks: number;
}

export class SlotInterestDto {
  @ApiProperty({ description: 'Slot ID' })
  slotId: string;

  @ApiProperty({ description: 'Date of the slot' })
  date: string;

  @ApiProperty({ description: 'Start time of the slot' })
  startTime: string;

  @ApiProperty({ description: 'Number of bookings for the slot' })
  bookings: number;

  @ApiProperty({ description: 'Preference level (High/Low)' })
  preference: string;
}

export class LeadTimePreferenceDto {
  @ApiProperty({ description: 'Average lead time in days' })
  averageLeadTime: number;

  @ApiProperty({ description: 'Array of lead times for each booking' })
  leadTimes: number[];
}

export class RepeatVisitorBehaviorDto {
  @ApiProperty({ description: 'Total number of unique visitors (by IP)' })
  totalVisitors: number;

  @ApiProperty({ description: 'Number of repeat visitors' })
  repeatVisitors: number;

  @ApiProperty({ description: 'Percentage of repeat visitors' })
  repeatRate: number;
}

export class FirstVsFinalBookingDto {
  @ApiProperty({ description: 'Total bookings with associated IP addresses' })
  totalBookingsWithIp: number;

  @ApiProperty({ description: 'Number of bookings where first clicked date matches final booked date' })
  matchingFirstAndFinal: number;

  @ApiProperty({ description: 'Percentage of matching first and final bookings' })
  matchRate: number;
}

export class CancellationDetailsDto {
  @ApiProperty({ description: 'Number of manually cancelled bookings' })
  manualCancellations: number;

  @ApiProperty({ description: 'Number of automatically cancelled (expired) bookings' })
  autoCancellations: number;

  @ApiProperty({ description: 'Total number of cancellations' })
  totalCancellations: number;

  @ApiProperty({ description: 'Number of rebookings after cancellation' })
  rebookingsAfterCancellation: number;
}

export class NewStudentInfoDto {
  @ApiProperty({ description: 'Daily new student counts' })
  daily: { date: string; count: number }[];

  @ApiProperty({ description: 'Weekly new student counts' })
  weekly: { week: string; count: number }[];
}

export class ManualAppointmentsDto {
  @ApiProperty({ description: 'Daily manual appointment counts' })
  daily: { date: string; count: number }[];

  @ApiProperty({ description: 'Weekly manual appointment counts' })
  weekly: { week: string; count: number }[];

  @ApiProperty({ description: 'Monthly manual appointment counts' })
  monthly: { month: string; count: number }[];
}

export class ComprehensiveAnalyticsResponseDto {
  @ApiProperty({ description: 'First date picked by most users', type: FirstDatePickedDto, nullable: true })
  firstDatePicked: FirstDatePickedDto | null;

  @ApiProperty({ description: 'First slot picked by most users', type: SlotPickedDto, nullable: true })
  firstSlotPicked: SlotPickedDto | null;

  @ApiProperty({ description: 'Most preferred date', type: FirstDatePickedDto, nullable: true })
  mostPreferredDate: FirstDatePickedDto | null;

  @ApiProperty({ description: 'Most preferred slot', type: SlotPickedDto, nullable: true })
  mostPreferredSlot: SlotPickedDto | null;

  @ApiProperty({ description: 'Less preferred slot', type: SlotPickedDto, nullable: true })
  lessPreferredSlot: SlotPickedDto | null;

  @ApiProperty({ description: 'Most preferred day of the week', type: PreferredDayDto, nullable: true })
  mostPreferredDay: PreferredDayDto | null;

  @ApiProperty({ description: 'Less preferred day of the week', type: PreferredDayDto, nullable: true })
  lessPreferredDay: PreferredDayDto | null;

  @ApiProperty({ description: 'Peak selection time (hour)', type: PeakSelectionTimeDto, nullable: true })
  peakSelectionTime: PeakSelectionTimeDto | null;

  @ApiProperty({ description: 'Day of the week with most first clicks', type: PreferredDayDto, nullable: true })
  peakSelectionDay: PreferredDayDto | null;

  @ApiProperty({ description: 'Interest in all slots', type: [SlotInterestDto] })
  slotInterest: SlotInterestDto[];

  @ApiProperty({ description: 'Lead time preference', type: LeadTimePreferenceDto })
  leadTimePreference: LeadTimePreferenceDto;

  @ApiProperty({ description: 'Repeat visitor behavior', type: RepeatVisitorBehaviorDto })
  repeatVisitorBehavior: RepeatVisitorBehaviorDto;

  @ApiProperty({ description: 'First choice vs final booking comparison', type: FirstVsFinalBookingDto })
  firstVsFinalBooking: FirstVsFinalBookingDto;

  @ApiProperty({ description: 'Cancellation details', type: CancellationDetailsDto })
  cancellationDetails: CancellationDetailsDto;

  @ApiProperty({ description: 'New student information added', type: NewStudentInfoDto })
  newStudentInfo: NewStudentInfoDto;

  @ApiProperty({ description: 'Manual appointments issued', type: ManualAppointmentsDto })
  manualAppointments: ManualAppointmentsDto;
}