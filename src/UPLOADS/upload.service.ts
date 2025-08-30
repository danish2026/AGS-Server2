import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as AWS from "aws-sdk";
import { DataResponseDto } from "../shared/dto/data-response-dto";
import { CreateUploadSignedUrlDto } from "./dto/create_url";
import { GenerateDownloadSignedUrl } from "./dto/generateUrl";
import { FileUploadResponseDto } from "./dto/response.dto";
import imageFormats from "./formats";

const crypto = require("crypto");

@Injectable()
export class UploadService {
  private s3: AWS.S3;

  constructor(
    @Inject("imageMimeTypes") private imageMimeTypes: string[],
    @Inject("compressImage")
    private compressImage: (file: Express.Multer.File) => Promise<Buffer>,
    @Inject("getMime")
    private getFormat: (
      file: Express.Multer.File
    ) => Promise<{ mime: string; ext: string }>,
    private readonly configService: ConfigService
  ) {
    const credentials = new AWS.Credentials({
      accessKeyId: this.configService.get("S3_ACCESS_KEY"),
      secretAccessKey: this.configService.get("S3_SECRET_KEY"),
    });

    this.s3 = new AWS.S3({
      credentials,
      region: this.configService.get("S3_REGION"),
    });
  }
  async uploadImage(file: Express.Multer.File) {
    try {
      const fileFormat = await this.getFormat(file);
      if (!this.imageMimeTypes.includes(fileFormat?.mime))
        throw new BadRequestException("Invalid File Type..Please check");
      const resizedImg = await this.compressImage(file);

      const dirName = "ags";
      const fileName = `${Date.now()}-${file.originalname}`;

      const params = {
        Bucket: process.env.S3_BUCKET,
        Key: `${dirName}/${fileName}`,
        Body: resizedImg,
        ACL: "public-read",
        ContentType: fileFormat?.mime,
      };

      const data = await this.s3.upload(params).promise();
      return new DataResponseDto(
        data?.Location,
        true,
        "Image uploaded successfully"
      );
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException();
    }
  }

  async uploadImages(files: Array<Express.Multer.File>) {
    try {
      const images = [];
      for (const file of files) {
        const fileFormat = await this.getFormat(file);
        if (!this.imageMimeTypes.includes(fileFormat?.mime))
          throw new BadRequestException("Invalid File Type..Please check");
        const resizedImg = await this.compressImage(file);
        const dirName = "ags";
        const fileName = `${Date.now()}-${file.originalname}`;
        const params = {
          Bucket: process.env.S3_BUCKET,
          Key: `${dirName}/${fileName}`,
          Body: resizedImg,
          ACL: "public-read",
          ContentType: fileFormat?.mime,
        };
        const data = await this.s3.upload(params).promise();
        images.push(data?.Location);
      }
      return new DataResponseDto(images, true, "Images uploaded successfully");
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException(err);
    }
  }

  async fileUpload(file: Express.Multer.File) {
    try {
      const fileFormat = await this.getFormat(file);
      const dirName = "ags";
      const fileName = `${Date.now()}-${file.originalname}`;
      const params = {
        Bucket: process.env.S3_BUCKET,
        Key: `${dirName}/${fileName}`,
        Body: file.buffer,
        ACL: "public-read",
        ContentType: fileFormat?.mime,
      };
      const data = await this.s3.upload(params).promise();
      return new DataResponseDto(
        new FileUploadResponseDto(data, file),
        true,
        "File uploaded successfully"
      );
    } catch (err) {
      console.log(err);
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException();
    }
  }

  async uploadMultipleFiles(files: Array<Express.Multer.File>) {
    try {
      const uploadedFiles = [];
      for (const file of files) {
        const fileFormat = await this.getFormat(file);
        const dirName = "ags";
        const fileName = `${Date.now()}-${file.originalname}`;
        const params = {
          Bucket: process.env.S3_BUCKET,
          Key: `${dirName}/${fileName}`,
          Body: file.buffer,
          ACL: "public-read",
          ContentType: fileFormat?.mime,
        };
        const data = await this.s3.upload(params).promise();
        uploadedFiles.push(new FileUploadResponseDto(data, file));
      }
      return new DataResponseDto(
        uploadedFiles,
        true,
        "Files uploaded successfully"
      );
    } catch (err) {
      console.log(err);
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException();
    }
  }

  async deleteFromS3(key: any): Promise<AWS.S3.DeleteObjectOutput> {
    try {
      if (!key) {
        throw new HttpException(
          "Invalid S3 key provided",
          HttpStatus.BAD_REQUEST
        );
      }

      const keyStr = String(key);

      const bucketName = "bairuha-bucket";

      const finalKey =
        typeof keyStr === "string" && keyStr.includes(bucketName)
          ? keyStr.split("/").slice(1).join("/")
          : keyStr;

      const params = {
        Bucket: bucketName,
        Key: finalKey,
      };

      const deleted = await this.s3.deleteObject(params).promise();
      return deleted;
    } catch (err) {
      console.error("Error deleting object from S3:", err);
      console.error("Attempted to delete key:", key, "Type:", typeof key);

      if (err instanceof HttpException) {
        throw err;
      }

      if (err.code === "NoSuchKey" || err.code === "NotFound") {
        throw new HttpException(
          "File not found in S3 storage",
          HttpStatus.NOT_FOUND
        );
      }

      throw new HttpException(
        "Failed to remove image from S3",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async generateSignedUrl({ extension }: CreateUploadSignedUrlDto) {
    try {
      if (!imageFormats[extension])
        throw new BadRequestException("Invalid File Extension");
      let uuid = crypto.randomUUID();
      const dirName = process.env.DIRECTORY;
      const key = `${uuid}.${imageFormats[extension]}`;
      const params = {
        Bucket: process.env.BUCKET_NAME,
        Key: `${dirName}/${key}`,
        Expires: Number(process.env.URL_EXPIRY),
        ACL: "public-read",
        ContentType: `image/${extension}`,
      };
      const url = await this.s3.getSignedUrlPromise("putObject", params);
      return new DataResponseDto(
        { key, url },
        true,
        "Signed URL generated successfully"
      );
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException();
    }
  }

  async getSignedUrl({ name }: GenerateDownloadSignedUrl) {
    try {
      const params = {
        Bucket: process.env.BUCKET_NAME,
        Key: `images/${name}`,
        Expires: Number(process.env.URL_EXPIRY),
      };
      const url = await this.s3.getSignedUrlPromise("getObject", params);
      return new DataResponseDto(
        url,
        true,
        "Download URL generated successfully"
      );
    } catch (err) {
      throw new InternalServerErrorException();
    }
  }
}
