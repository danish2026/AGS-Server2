import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsOptional, IsUUID } from "class-validator";

export class RejectAssetPartRequestDto {
  @ApiProperty({ description: "Employee ID who rejected the request" })
  @IsUUID()
  approved_by: string;

  @ApiPropertyOptional({ description: "Rejection notes" })
  @IsString()
  @IsOptional()
  approval_notes?: string;
} 