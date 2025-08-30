import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsEnum, IsUUID } from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";

export class AssetPartsPaginationDto extends PageOptionsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  asset_id?: string;

  @ApiProperty({
    required: false,
    description: "Filter assets by tag code",
    example: "TAG001",
  })
  @IsOptional()
  @IsString()
  asset_code?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(["Active", "Faulty", "Replaced", "Retired"])
  status?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  parent_part_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  vendor_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  assigned_to?: string;

  @ApiProperty({ 
    required: false,
    description: "Filter count balance by specific employee who made the requests"
  })
  @IsOptional()
  @IsUUID()
  requested_by?: string;
}
