import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsOptional, IsUUID } from "class-validator";

export class ApproveAssetPartRequestDto {
  @ApiProperty({ description: "Employee ID who approved the request" })
  @IsUUID()
  approved_by: string;

  @ApiPropertyOptional({ description: "Approval notes" })
  @IsString()
  @IsOptional()
  approval_notes?: string;
} 