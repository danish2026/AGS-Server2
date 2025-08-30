import {
  IsDateString,
  IsInt,
  IsNumber,
  Max,
  Min,
  IsOptional,
  IsString,
} from "class-validator";

export class CreateVendorPerformanceDto {
  @IsInt()
  vendor_id: number;

  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(1)
  @Max(5)
  rating: number;

  @IsInt()
  @Min(0)
  @Max(100)
  on_time_completion: number;

  @IsInt()
  @Min(1)
  @Max(5)
  cost_rating: number;

  @IsDateString()
  last_audit_date: string;

  @IsOptional()
  @IsString()
  comment?: string;
}
