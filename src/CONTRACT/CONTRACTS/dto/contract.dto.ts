import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsInt,
  IsString,
  IsOptional,
  IsDate,
  IsNumber,
  IsUUID,
  IsNotEmpty,
  IsEnum,
} from "class-validator";
import { PageOptionsDto } from "../../../shared/dto/Page-Options-Dto";
import { ContractStatus } from "../contract.entity";
import { Transform } from "class-transformer";

export class CreateContractDto {
  @ApiProperty({ description: "Vendor ID" })
  @IsInt()
  vendor_id: number;

  @ApiProperty({ description: "Contract type (AMC, Warranty, Project-based)" })
  @IsString()
  contract_type: string;

  @ApiProperty({ description: "Start date" })
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  start_date: Date;

  @ApiProperty({ description: "End date" })
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  end_date: Date;

  @ApiProperty({ description: "Scope of work" })
  @IsString()
  scope_of_work: string;

  @ApiProperty({ description: "Payment terms" })
  @IsString()
  payment_terms: string;

  @ApiProperty({ description: "Contract value" })
  @IsNumber()
  contract_value: number;

  @ApiProperty({ description: "SLA terms", required: false })
  @IsOptional()
  @IsString()
  sla_terms?: string;

  @ApiProperty({ description: "Renewal reminder days", required: false })
  @IsOptional()
  @IsInt()
  renewal_reminder_days?: number;

  @ApiProperty({ description: "Status", enum: ContractStatus })
  @IsEnum(ContractStatus)
  status: ContractStatus;

  @ApiProperty({ description: "Document path", required: false })
  @IsOptional()
  @IsString()
  document_path?: string;

  @ApiProperty({ description: "Created by (user_id)" })
  @IsUUID()
  created_by: string;
}

export class UpdateContractDto extends PartialType(CreateContractDto) {}

export class QueryContractDto extends PageOptionsDto {
  @ApiProperty({ description: "Filter by vendor ID", required: false })
  @IsOptional()
  @IsInt()
  vendor_id?: number;

  @ApiProperty({ description: "Filter by contract type", required: false })
  @IsOptional()
  @IsString()
  contract_type?: string;

  @ApiProperty({
    description: "Filter by status",
    required: false,
    enum: ContractStatus,
  })
  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;

  @ApiProperty({ description: "Filter by start date", required: false })
  @IsOptional()
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  start_date?: Date;

  @ApiProperty({ description: "Filter by end date", required: false })
  @IsOptional()
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  end_date?: Date;

  @ApiProperty({
    description: "Filter by created by (user_id)",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  created_by?: string;
}
