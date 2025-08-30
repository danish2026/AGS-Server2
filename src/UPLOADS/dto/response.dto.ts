import { ApiProperty } from "@nestjs/swagger";

export class ImageResponseDto {
  @ApiProperty({
    description: "The URL of the uploaded file",
    example: "https://s3.amazonaws.com/bucket-name/ags/1234567890-image.jpg",
  })
  readonly url: string;

  @ApiProperty({
    description: "The S3 key of the uploaded file",
    example: "ags/1234567890-image.jpg",
  })
  readonly key: string;

  constructor(data: any) {
    this.url = data?.Location;
    this.key = data?.key;
  }
}

export class FileUploadResponseDto {
  @ApiProperty({
    description: "The URL of the uploaded file",
    example: "https://s3.amazonaws.com/bucket-name/ags/1234567890-document.pdf",
  })
  readonly url: string;

  @ApiProperty({
    description: "The S3 key of the uploaded file",
    example: "ags/1234567890-document.pdf",
  })
  readonly key: string;

  @ApiProperty({
    description: "The original filename",
    example: "document.pdf",
  })
  readonly originalName: string;

  @ApiProperty({
    description: "The MIME type of the file",
    example: "application/pdf",
  })
  readonly mimeType: string;

  @ApiProperty({
    description: "The size of the file in bytes",
    example: 1024000,
  })
  readonly size: number;

  constructor(data: any, originalFile?: Express.Multer.File) {
    this.url = data?.Location;
    this.key = data?.key;
    this.originalName = originalFile?.originalname || "";
    this.mimeType = originalFile?.mimetype || "";
    this.size = originalFile?.size || 0;
  }
}
