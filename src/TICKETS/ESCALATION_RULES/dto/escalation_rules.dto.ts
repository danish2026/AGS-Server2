import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsUUID,
  IsOptional,
  IsString,
  IsBoolean,
  IsNumber,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateEscalationRuleDto {
  @ApiProperty({ description: "Rule name" })
  @IsString()
  name: string;

  @ApiProperty({ description: "Description", required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: "Priority ID", required: false })
  @IsOptional()
  @IsUUID()
  priority_id?: string;

  @ApiProperty({ description: "Category ID", required: false })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiProperty({ description: "Trigger hours" })
  @IsNumber()
  trigger_hours: number;

  @ApiProperty({ description: "Escalate to user ID", required: false })
  @IsOptional()
  @IsUUID()
  escalate_to_user_id?: string;

  @ApiProperty({ description: "Escalate to role ID", required: false })
  @IsOptional()
  @IsUUID()
  escalate_to_role_id?: string;

  @ApiProperty({ description: "Is active", required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateEscalationRuleDto extends PartialType(
  CreateEscalationRuleDto
) {}

export class QueryEscalationRuleDto extends PageOptionsDto {
  @ApiProperty({ description: "Name", required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: "Priority ID", required: false })
  @IsOptional()
  @IsUUID()
  priority_id?: string;

  @ApiProperty({ description: "Category ID", required: false })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiProperty({ description: "Escalate to user ID", required: false })
  @IsOptional()
  @IsUUID()
  escalate_to_user_id?: string;

  @ApiProperty({ description: "Escalate to role ID", required: false })
  @IsOptional()
  @IsUUID()
  escalate_to_role_id?: string;

  @ApiProperty({ description: "Is active", required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
