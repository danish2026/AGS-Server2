import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { PageOptionsDto } from "../../shared/dto/Page-Options-Dto";

export class OrganizationPaginationDto extends PageOptionsDto {
  @ApiProperty({ required: false, description: "Filter by organization name" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false, description: "Filter by organization code" })
  @IsOptional()
  @IsString()
  code?: string;
}
