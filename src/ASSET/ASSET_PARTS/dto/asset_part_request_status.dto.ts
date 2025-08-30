import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsOptional, IsString, IsUUID } from "class-validator";

export class AssetPartRequestStatusDto {
  @ApiProperty({
    description: "Request ID to update status",
    example: "123e4567-e89b-12d3-a456-426614174000"
  })
  @IsUUID()
  request_id: string;

  @ApiProperty({
    description: "Whether the request is accepted",
    example: true
  })
  @IsBoolean()
  is_accepted: boolean;

  @ApiProperty({
    description: "Notes for the status update",
    example: "Request approved and parts allocated",
    required: false
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: "Employee ID who is updating the status",
    example: "123e4567-e89b-12d3-a456-426614174000"
  })
  @IsUUID()
  updated_by: string;
} 