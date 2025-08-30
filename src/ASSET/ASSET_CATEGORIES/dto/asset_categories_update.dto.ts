import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class UpdateAssetCategoryDto {
  @ApiPropertyOptional({ example: "HVAC" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: "Category for heating, ventilation, and air conditioning systems",
  })
  @IsOptional()
  @IsString()
  description?: string;
}
