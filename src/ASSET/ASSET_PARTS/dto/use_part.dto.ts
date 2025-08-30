import { ApiProperty } from "@nestjs/swagger";
import { IsUUID, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class UsePartDto {
  @ApiProperty({
    description: "Asset part ID to use",
    example: "123e4567-e89b-12d3-a456-426614174000"
  })
  @IsUUID()
  part_id: string;

  @ApiProperty({
    description: "Number of parts to use",
    example: 1,
    minimum: 1
  })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({
    description: "Request ID associated with this usage",
    example: "123e4567-e89b-12d3-a456-426614174000",
    required: false
  })
  @IsOptional()
  @IsUUID()
  request_id?: string;

  @ApiProperty({
    description: "Notes about the usage",
    example: "Used for maintenance work",
    required: false
  })
  @IsOptional()
  @IsString()
  usage_notes?: string;

  @ApiProperty({
    description: "Employee ID who is using the parts",
    example: "123e4567-e89b-12d3-a456-426614174000"
  })
  @IsUUID()
  used_by: string;
} 