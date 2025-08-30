import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { PageOptionsDto } from "../../shared/dto/Page-Options-Dto";

export class DepartmentPaginationDto extends PageOptionsDto {
  @ApiProperty({ required: false, description: "Filter by department name" })
  @IsOptional()
  @IsString()
  dept_name?: string;

  @ApiProperty({ required: false, description: "Filter by department code" })
  @IsOptional()
  @IsString()
  dept_code?: string;
}
