import { ApiProperty, PartialType, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  IsInt,
  IsArray,
  IsDateString,
  ArrayNotEmpty,
  Min,
  Max,
} from "class-validator";
import {
  TicketTypeEnum,
  TicketStatusEnum,
  TicketSourceEnum,
} from "../tickets.entity";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";
import { Type } from "class-transformer";
import { Order } from "../../../shared/constants/constants";

export class CreateTicketDto {
  @ApiProperty({ description: "Linked asset ID", required: false })
  @IsOptional()
  @IsUUID()
  asset_id?: string;

  @ApiProperty({ description: "Linked part ID", required: false })
  @IsOptional()
  @IsUUID()
  part_id?: string;

  @ApiProperty({ description: "Short description of issue", maxLength: 150 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  @IsOptional()
  title: string;

  @ApiProperty({ description: "Detailed issue content" })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ enum: TicketTypeEnum, description: "Type of ticket" })
  @IsEnum(TicketTypeEnum)
  @IsOptional()
  ticket_type: TicketTypeEnum;

  @ApiProperty({
    enum: TicketStatusEnum,
    description: "Status of ticket",
    required: false,
  })
  @IsOptional()
  @IsEnum(TicketStatusEnum)
  status?: TicketStatusEnum;

  @ApiProperty({
    enum: TicketSourceEnum,
    description: "Source of ticket",
    required: false,
  })
  @IsOptional()
  @IsEnum(TicketSourceEnum)
  source?: TicketSourceEnum;

  @ApiProperty({ description: "User ID of reporter" })
  @IsUUID()
  reported_by: string;

  @ApiProperty({ description: "User ID of assignee", required: false })
  @IsOptional()
  @IsUUID()
  assigned_to?: string;

  @ApiProperty({ description: "Physical location (area) ID", required: false })
  @IsOptional()
  @IsUUID()
  location_id?: string;

  @ApiProperty({ description: "Escalation level", required: false, default: 0 })
  @IsOptional()
  @IsInt()
  escalation_level?: number;

  @ApiProperty({ description: "Ticket number", required: false })
  @IsOptional()
  @IsString()
  ticket_number?: string;

  @ApiProperty({ description: "Category ID", required: false })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiProperty({ description: "Category ID", required: false })
  @IsOptional()
  @IsUUID()
  area_id?: string;

  @ApiProperty({ description: "Priority ID", required: false })
  @IsOptional()
  @IsUUID()
  priority_id?: string;

  @ApiProperty({ description: "SLA Policy ID", required: false })
  @IsOptional()
  @IsUUID()
  sla_policy_id?: string;

  @ApiProperty({ description: "Department ID", required: false })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiProperty({ description: "Reported on date", required: false })
  @IsOptional()
  reported_on?: Date;

  @ApiProperty({ description: "Due date", required: false })
  @IsOptional()
  due_date?: Date;

  @ApiProperty({ description: "Resolved on date", required: false })
  @IsOptional()
  resolved_on?: Date;

  @ApiProperty({ description: "Closed date", required: false })
  @IsOptional()
  closed_date?: Date;

  @ApiProperty({ description: "Resolution notes", required: false })
  @IsOptional()
  @IsString()
  resolution_notes?: string;

  @ApiProperty({ description: "Media URLs", required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  media?: string[];

  @ApiProperty({ description: "Estimated hours", required: false })
  @IsOptional()
  estimated_hours?: number;

  @ApiProperty({ description: "Actual hours", required: false })
  @IsOptional()
  actual_hours?: number;

  @ApiProperty({ description: "Created at", required: false })
  @IsOptional()
  created_at?: Date;

  @ApiProperty({ description: "Updated at", required: false })
  @IsOptional()
  updated_at?: Date;

  @ApiProperty({ description: "Source note", required: false })
  @IsOptional()
  @IsString()
  source_note?: string;
}

export class UpdateTicketDto extends PartialType(CreateTicketDto) {}

export class QueryTicketDto extends PageOptionsDto {
  @ApiProperty({ description: "Filter by status", required: false })
  @IsOptional()
  @IsEnum(TicketStatusEnum)
  status?: TicketStatusEnum;

  @ApiProperty({
    description: "Filter by multiple statuses",
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(TicketStatusEnum, { each: true })
  statuses?: TicketStatusEnum[];

  @ApiProperty({ description: "Filter by ticket type", required: false })
  @IsOptional()
  @IsEnum(TicketTypeEnum)
  ticket_type?: TicketTypeEnum;

  @ApiProperty({ description: "Filter by source", required: false })
  @IsOptional()
  @IsEnum(TicketSourceEnum)
  source?: TicketSourceEnum;

  @ApiProperty({ description: "Filter by asset ID", required: false })
  @IsOptional()
  @IsUUID()
  asset_id?: string;

  @ApiProperty({ description: "Filter by part ID", required: false })
  @IsOptional()
  @IsUUID()
  part_id?: string;

  @ApiProperty({ description: "Filter by location ID", required: false })
  @IsOptional()
  @IsUUID()
  location_id?: string;

  @ApiProperty({ description: "Filter by ticket number", required: false })
  @IsOptional()
  @IsString()
  ticket_number?: string;

  @ApiProperty({ description: "Filter by category ID", required: false })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiProperty({ description: "Filter by priority ID", required: false })
  @IsOptional()
  @IsUUID()
  priority_id?: string;

  @ApiProperty({ description: "Filter by SLA Policy ID", required: false })
  @IsOptional()
  @IsUUID()
  sla_policy_id?: string;

  @ApiProperty({
    description: "Filter by priority name (selector)",
    required: false,
  })
  @IsOptional()
  @IsString()
  priority?: string;

  @ApiProperty({ description: "Filter by department ID", required: false })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiProperty({ description: "Filter by reported on date", required: false })
  @IsOptional()
  reported_on?: Date;

  @ApiProperty({ description: "Filter by due date", required: false })
  @IsOptional()
  due_date?: Date;

  @ApiProperty({ description: "Filter by resolved on date", required: false })
  @IsOptional()
  resolved_on?: Date;

  @ApiProperty({ description: "Filter by closed date", required: false })
  @IsOptional()
  closed_date?: Date;

  @ApiProperty({ description: "Filter by resolution notes", required: false })
  @IsOptional()
  @IsString()
  resolution_notes?: string;

  @ApiProperty({ description: "Filter by estimated hours", required: false })
  @IsOptional()
  estimated_hours?: number;

  @ApiProperty({ description: "Filter by actual hours", required: false })
  @IsOptional()
  actual_hours?: number;

  @ApiProperty({ description: "Filter by created at", required: false })
  @IsOptional()
  created_at?: Date;

  @ApiProperty({ description: "Filter by updated at", required: false })
  @IsOptional()
  updated_at?: Date;

  @ApiProperty({ description: "Filter by source note", required: false })
  @IsOptional()
  @IsString()
  source_note?: string;

  @ApiProperty({
    description: "Search term for full-text search",
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: "Filter by date from", required: false })
  @IsOptional()
  @IsDateString()
  date_from?: string;

  @ApiProperty({ description: "Filter by date to", required: false })
  @IsOptional()
  @IsDateString()
  date_to?: string;

  @ApiProperty({
    description: "Filter by reported by (user ID)",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  reported_by?: string;

  @ApiProperty({
    description: "Filter by assigned to (user ID)",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  assigned_to?: string;

  @ApiProperty({
    description: "1=assigned, 2=unassigned",
    required: false,
    enum: [1, 2],
  })
  @IsOptional()
  assigned?: number;
}

// New DTOs for advanced workflow features
export class TicketStatusTransitionDto {
  @ApiProperty({
    enum: TicketStatusEnum,
    description: "New status for the ticket",
  })
  @IsEnum(TicketStatusEnum)
  status: TicketStatusEnum;

  @ApiProperty({ description: "User ID performing the transition" })
  @IsUUID()
  user_id: string;

  @ApiProperty({ description: "Resolution notes", required: false })
  @IsOptional()
  @IsString()
  resolution_notes?: string;

  @ApiProperty({ description: "Additional comments", required: false })
  @IsOptional()
  @IsString()
  comments?: string;
}

export class TicketAssignmentDto {
  @ApiProperty({ description: "User ID to assign the ticket to" })
  @IsUUID()
  assigned_to: string;

  @ApiProperty({ description: "User ID performing the assignment" })
  @IsUUID()
  assigned_by: string;

  @ApiProperty({ description: "Additional comments", required: false })
  @IsOptional()
  @IsString()
  comments?: string;
}

export class TicketEscalationDto {
  @ApiProperty({ description: "User ID performing the escalation" })
  @IsUUID()
  escalated_by: string;

  @ApiProperty({ description: "Reason for escalation", required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class BulkDeleteTicketsDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  ids: string[];
}

// Analytics Pagination DTO
export class AnalyticsPaginationDto {
  @ApiPropertyOptional({
    minimum: 1,
    default: 1,
    description: "Page number (1-based)",
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  readonly page?: number = 1;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 100,
    default: 10,
    description: "Number of items per page",
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  readonly take?: number = 10;

  @ApiPropertyOptional({
    enum: Order,
    default: Order.DESC,
    description: "Sort order: ASC or DESC",
  })
  @IsEnum(Order)
  @IsOptional()
  readonly order?: Order = Order.DESC;

  @ApiPropertyOptional({ description: "Filter by priority ID" })
  @IsUUID()
  @IsOptional()
  readonly priority_id?: string;
}
