import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID, IsDate } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class PartReplacementLogPaginationDto extends PageOptionsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  part_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  old_serial?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  new_serial?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  replaced_by?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  replaced_on_from?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  replaced_on_to?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;
} 