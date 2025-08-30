import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsNotEmpty, IsString, IsUUID } from "class-validator";

export class CreateAssetDocumentDto {
  @ApiProperty({ example: "uuid" })
  @IsUUID()
  @IsNotEmpty()
  asset_id: string;

  @ApiProperty({
    example: "invoice",
    description: "Type of document (invoice, manual, compliance, etc)",
  })
  @IsString()
  @IsNotEmpty()
  doc_type: string;

  @ApiProperty({ example: ["https://example.com/file.pdf"] })
  @IsNotEmpty()
  file_url: string[];
}
