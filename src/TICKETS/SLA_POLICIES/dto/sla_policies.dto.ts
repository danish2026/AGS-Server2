import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsUUID,
  IsOptional,
  IsString,
  IsBoolean,
  IsNumber,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class CreateSlaPolicyDto {
  @ApiProperty({ description: "Policy name" })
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

  @ApiProperty({ description: "Response time in hours" })
  @IsNumber()
  response_time_hours: number;

  @ApiProperty({ description: "Resolution time in hours" })
  @IsNumber()
  resolution_time_hours: number;

  @ApiProperty({ description: "Is active", required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateSlaPolicyDto extends PartialType(CreateSlaPolicyDto) {}

export class QuerySlaPolicyDto extends PageOptionsDto {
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

  @ApiProperty({ description: "Is active", required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
