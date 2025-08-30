import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsUUID, IsOptional, IsBoolean, IsDate } from "class-validator";
import { Type } from "class-transformer";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateTicketSlaTrackingDto {
  @ApiProperty({ description: "Ticket ID" })
  @IsUUID()
  ticket_id: string;

  @ApiProperty({ description: "SLA Policy ID" })
  @IsUUID()
  sla_policy_id: string;

  @ApiProperty({ description: "Response due date" })
  @IsDate()
  @Type(() => Date)
  response_due_date: Date;

  @ApiProperty({ description: "Resolution due date" })
  @IsDate()
  @Type(() => Date)
  resolution_due_date: Date;

  @ApiProperty({ description: "First response date", required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  first_response_date?: Date;

  @ApiProperty({ description: "Resolution date", required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  resolution_date?: Date;

  @ApiProperty({ description: "Response SLA breached", required: false })
  @IsOptional()
  @IsBoolean()
  response_sla_breached?: boolean;

  @ApiProperty({ description: "Resolution SLA breached", required: false })
  @IsOptional()
  @IsBoolean()
  resolution_sla_breached?: boolean;
}

export class UpdateTicketSlaTrackingDto extends PartialType(
  CreateTicketSlaTrackingDto
) {}

export class QueryTicketSlaTrackingDto extends PageOptionsDto {
  @ApiProperty({ description: "Ticket ID", required: false })
  @IsOptional()
  @IsUUID()
  ticket_id?: string;

  @ApiProperty({ description: "SLA Policy ID", required: false })
  @IsOptional()
  @IsUUID()
  sla_policy_id?: string;

  @ApiProperty({ description: "Response SLA breached", required: false })
  @IsOptional()
  @IsBoolean()
  response_sla_breached?: boolean;

  @ApiProperty({ description: "Resolution SLA breached", required: false })
  @IsOptional()
  @IsBoolean()
  resolution_sla_breached?: boolean;
}
