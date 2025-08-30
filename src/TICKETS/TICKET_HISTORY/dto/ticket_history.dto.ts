import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsUUID, IsOptional, IsString } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateTicketHistoryDto {
  @ApiProperty({ description: "Ticket ID" })
  @IsUUID()
  ticket_id: string;

  @ApiProperty({ description: "User ID" })
  @IsUUID()
  user_id: string;

  @ApiProperty({ description: "Action type" })
  @IsString()
  action_type: string;

  @ApiProperty({ description: "Old value", required: false })
  @IsOptional()
  @IsString()
  old_value?: string;

  @ApiProperty({ description: "New value", required: false })
  @IsOptional()
  @IsString()
  new_value?: string;

  @ApiProperty({ description: "Field name", required: false })
  @IsOptional()
  @IsString()
  field_name?: string;

  @ApiProperty({ description: "Comments", required: false })
  @IsOptional()
  @IsString()
  comments?: string;
}

export class UpdateTicketHistoryDto extends PartialType(
  CreateTicketHistoryDto
) {}

export class QueryTicketHistoryDto extends PageOptionsDto {
  @ApiProperty({ description: "Ticket ID", required: false })
  @IsOptional()
  @IsUUID()
  ticket_id?: string;

  @ApiProperty({ description: "User ID", required: false })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiProperty({ description: "Action type", required: false })
  @IsOptional()
  @IsString()
  action_type?: string;

  @ApiProperty({ description: "Field name", required: false })
  @IsOptional()
  @IsString()
  field_name?: string;
}
