import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsOptional, IsString, IsUUID } from "class-validator";

export class UpdateAssetDocumentDto {
  @ApiPropertyOptional({ example: "uuid" })
  @IsUUID()
  @IsOptional()
  asset_id?: string;

  @ApiPropertyOptional({
    example: "invoice",
    description: "Type of document (invoice, manual, compliance, etc)",
  })
  @IsString()
  @IsOptional()
  doc_type?: string;

  @ApiPropertyOptional({ example: ["https://example.com/file.pdf"] })
  @IsOptional()
  file_url?: string[];
}
