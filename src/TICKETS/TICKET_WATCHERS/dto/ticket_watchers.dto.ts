import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsUUID, IsOptional, IsBoolean } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateTicketWatcherDto {
  @ApiProperty({ description: "Ticket ID" })
  @IsUUID()
  ticket_id: string;

  @ApiProperty({ description: "User ID" })
  @IsUUID()
  user_id: string;

  @ApiProperty({ description: "Added by (user ID)" })
  @IsUUID()
  added_by: string;

  @ApiProperty({ description: "Is active", required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateTicketWatcherDto extends PartialType(
  CreateTicketWatcherDto
) {}

export class QueryTicketWatcherDto extends PageOptionsDto {
  @ApiProperty({ description: "Ticket ID", required: false })
  @IsOptional()
  @IsUUID()
  ticket_id?: string;

  @ApiProperty({ description: "User ID", required: false })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiProperty({ description: "Added by (user ID)", required: false })
  @IsOptional()
  @IsUUID()
  added_by?: string;

  @ApiProperty({ description: "Is active", required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
