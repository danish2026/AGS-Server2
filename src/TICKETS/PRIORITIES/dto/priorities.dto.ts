import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsOptional,
  IsString,
  IsInt,
  Min,
  Max,
  IsArray,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreatePriorityDto {
  @ApiProperty({ description: "Priority name" })
  @IsString()
  name: string;

  @ApiProperty({ description: "Priority level (1-10)" })
  @IsInt()
  @Min(1)
  @Max(10)
  level: number;

  @ApiProperty({ description: "Color code", required: false })
  @IsOptional()
  @IsString()
  color_code?: string;

  @ApiProperty({ description: "Description", required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdatePriorityDto extends PartialType(CreatePriorityDto) {}

export class QueryPriorityDto extends PageOptionsDto {
  @ApiProperty({ description: "Name", required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: "Level", required: false })
  @IsOptional()
  @IsInt()
  level?: number;

  @ApiProperty({ description: "Color code", required: false })
  @IsOptional()
  @IsString()
  color_code?: string;
}

export class PriorityTicketReportDto extends PageOptionsDto {
  @ApiProperty({ description: "Priority ID", required: false })
  @IsOptional()
  @IsString()
  priority_id?: string;

  @ApiProperty({ description: "Start date for report", required: false })
  @IsOptional()
  @IsString()
  date_from?: string;

  @ApiProperty({ description: "End date for report", required: false })
  @IsOptional()
  @IsString()
  date_to?: string;

  @ApiProperty({
    description: "Ticket statuses to filter",
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  statuses?: string[];

  @ApiProperty({
    description: "Ticket types to filter",
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  ticket_types?: string[];

  @ApiProperty({
    description: "Include ticket details",
    required: false,
    default: false,
  })
  @IsOptional()
  include_tickets?: boolean;
}
