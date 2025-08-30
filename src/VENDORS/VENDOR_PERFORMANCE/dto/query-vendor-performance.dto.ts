import { ApiProperty } from "@nestjs/swagger";
import {
  IsOptional,
  IsInt,
  IsDateString,
  Min,
  Max,
  IsNumber,
  IsString,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class QueryVendorPerformanceDto extends PageOptionsDto {
  @ApiProperty({ description: "Filter by vendor ID", required: false })
  @IsOptional()
  @IsInt()
  vendor_id?: number;

  @ApiProperty({
    description: "Filter by minimum rating",
    required: false,
    type: Number,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  min_rating?: number;

  @ApiProperty({
    description: "Filter by maximum rating",
    required: false,
    type: Number,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  max_rating?: number;

  @ApiProperty({
    description: "Filter by from date (last audit date)",
    required: false,
    type: String,
  })
  @IsOptional()
  @IsDateString()
  from_date?: string;

  @ApiProperty({
    description: "Filter by to date (last audit date)",
    required: false,
    type: String,
  })
  @IsOptional()
  @IsDateString()
  to_date?: string;

  @ApiProperty({ description: "Filter by comment (contains)", required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}
