import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateTicketAttachmentDto {
  @ApiProperty({ description: "Ticket ID" })
  @IsUUID()
  ticket_id: string;

  @ApiProperty({ description: "File URL" })
  @IsNotEmpty()
  @IsString()
  file_url: string;

  @ApiProperty({ description: "User ID of uploader" })
  @IsUUID()
  uploaded_by: string;
}

export class QueryTicketAttachmentDto extends PageOptionsDto {
  @ApiProperty({ description: "Filter by ticket ID", required: false })
  @IsOptional()
  @IsUUID()
  ticket_id?: string;
}
