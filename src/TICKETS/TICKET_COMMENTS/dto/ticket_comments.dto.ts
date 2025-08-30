import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";
import { TicketCommentTypeEnum } from "../ticket_comments.entity";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateTicketCommentDto {
  @ApiProperty({ description: "Ticket ID" })
  @IsUUID()
  ticket_id: string;

  @ApiProperty({ description: "User ID of author" })
  @IsUUID()
  user_id: string;

  @ApiProperty({ description: "Comment text" })
  @IsNotEmpty()
  @IsString()
  message: string;

  @ApiProperty({ enum: TicketCommentTypeEnum, description: "Type of comment" })
  @IsEnum(TicketCommentTypeEnum)
  type: TicketCommentTypeEnum;

  @ApiProperty({
    description: "Parent comment ID for replies",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  parent_comment_id?: string;
}

export class QueryTicketCommentDto extends PageOptionsDto {
  @ApiProperty({ description: "Filter by ticket ID", required: false })
  @IsOptional()
  @IsUUID()
  ticket_id?: string;

  @ApiProperty({ description: "Filter by parent comment ID", required: false })
  @IsOptional()
  @IsUUID()
  parent_comment_id?: string;
}
