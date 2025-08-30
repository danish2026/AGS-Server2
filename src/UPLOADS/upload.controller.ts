import {
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Public } from "../shared/decorator/public.decorator";
import { DataResponseDto } from "../shared/dto/data-response-dto";
import { CreateUploadSignedUrlDto } from "./dto/create_url";
import { GenerateDownloadSignedUrl } from "./dto/generateUrl";
import { UploadService } from "./upload.service";

@Controller("upload")
@ApiTags("File Upload")
@ApiBearerAuth()
@Public()
export class UploadController {
  constructor(private service: UploadService) {}

  @Get("url")
  @ApiOperation({
    summary: "Generate download signed URL",
    description: "Generate a signed URL for downloading files from S3",
  })
  @ApiResponse({
    status: 200,
    description: "Download URL generated successfully",
    type: DataResponseDto,
  })
  getSignedUrl(@Query() query: GenerateDownloadSignedUrl) {
    return this.service.getSignedUrl(query);
  }

  @Get("signed")
  @ApiOperation({
    summary: "Generate upload signed URL",
    description: "Generate a signed URL for uploading files to S3",
  })
  @ApiResponse({
    status: 200,
    description: "Upload URL generated successfully",
    type: DataResponseDto,
  })
  signedUrl(@Query() query: CreateUploadSignedUrlDto) {
    return this.service.generateSignedUrl(query);
  }

  @Post("image")
  @ApiOperation({
    summary: "Upload single image",
    description: "Upload a single image file with compression and validation",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    description: "Upload an image file",
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
          description: "Image file (JPEG, PNG, WebP supported, max 30MB)",
        },
      },
      required: ["file"],
    },
  })
  @ApiResponse({
    status: 201,
    description: "Image uploaded successfully",
    schema: {
      type: "object",
      properties: {
        data: {
          type: "string",
          example:
            "https://s3.amazonaws.com/bucket-name/ags/1234567890-image.jpg",
        },
        success: {
          type: "boolean",
          example: true,
        },
        message: {
          type: "string",
          example: "Image uploaded successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: "Invalid file type or size",
  })
  @ApiResponse({
    status: 500,
    description: "Internal server error",
  })
  @UseInterceptors(FileInterceptor("file"))
  uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 1000 * 1000 * 30 }), // 30MB
          new FileTypeValidator({ fileType: /(jpe?g|png|webp)$/i }),
        ],
      })
    )
    file: Express.Multer.File
  ): Promise<DataResponseDto> {
    return this.service.uploadImage(file);
  }

  @Post("images")
  @ApiOperation({
    summary: "Upload multiple images",
    description: "Upload multiple image files with compression and validation",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    description: "Upload multiple image files",
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: {
            type: "string",
            format: "binary",
          },
          description:
            "Array of image files (JPEG, PNG, WebP supported, max 30MB each)",
        },
      },
      required: ["files"],
    },
  })
  @ApiResponse({
    status: 201,
    description: "Images uploaded successfully",
    schema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: {
            type: "string",
          },
          example: [
            "https://s3.amazonaws.com/bucket-name/ags/1234567890-image1.jpg",
            "https://s3.amazonaws.com/bucket-name/ags/1234567890-image2.png",
          ],
        },
        success: {
          type: "boolean",
          example: true,
        },
        message: {
          type: "string",
          example: "Images uploaded successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: "Invalid file type or size",
  })
  @ApiResponse({
    status: 500,
    description: "Internal server error",
  })
  @UseInterceptors(FilesInterceptor("files"))
  uploadFiles(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 1000 * 1000 * 30 }), // 30MB per file
          new FileTypeValidator({ fileType: /(jpe?g|png|webp)$/i }),
        ],
      })
    )
    files: Array<Express.Multer.File>
  ) {
    return this.service.uploadImages(files);
  }

  @Post("file")
  @ApiOperation({
    summary: "Upload single file",
    description: "Upload a single file of any type (documents, PDFs, etc.)",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    description: "Upload a file",
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
          description: "File to upload (any type, max 30MB)",
        },
      },
      required: ["file"],
    },
  })
  @ApiResponse({
    status: 201,
    description: "File uploaded successfully",
    schema: {
      type: "object",
      properties: {
        data: {
          $ref: "#/components/schemas/FileUploadResponseDto",
        },
        success: {
          type: "boolean",
          example: true,
        },
        message: {
          type: "string",
          example: "File uploaded successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: "Invalid file size",
  })
  @ApiResponse({
    status: 500,
    description: "Internal server error",
  })
  @UseInterceptors(FileInterceptor("file"))
  fileUpload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1000 * 1000 * 30 })], // 30MB
      })
    )
    file: Express.Multer.File
  ) {
    return this.service.fileUpload(file);
  }

  @Post("files")
  @ApiOperation({
    summary: "Upload multiple files",
    description: "Upload multiple files of any type (documents, PDFs, etc.)",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    description: "Upload multiple files",
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: {
            type: "string",
            format: "binary",
          },
          description: "Array of files to upload (any type, max 30MB each)",
        },
      },
      required: ["files"],
    },
  })
  @ApiResponse({
    status: 201,
    description: "Files uploaded successfully",
    schema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: {
            $ref: "#/components/schemas/FileUploadResponseDto",
          },
        },
        success: {
          type: "boolean",
          example: true,
        },
        message: {
          type: "string",
          example: "Files uploaded successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: "Invalid file size",
  })
  @ApiResponse({
    status: 500,
    description: "Internal server error",
  })
  @UseInterceptors(FilesInterceptor("files"))
  uploadMultipleFiles(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 1000 * 1000 * 30 })], // 30MB per file
      })
    )
    files: Array<Express.Multer.File>
  ) {
    return this.service.uploadMultipleFiles(files);
  }
}
