import {
  InternalServerErrorException,
  UnauthorizedException,
} from "@nestjs/common";
import sharp from "sharp";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import * as mime from "mime-types";

export const UploadProvider = [
  {
    provide: "imageMimeTypes",
    useValue: [
      "image/jpeg", // JPEG images
      "image/png", // PNG images
      "image/webp", // WebP images
    ],
  },
  {
    provide: "compressImage",
    useFactory:
      () =>
      async (file: Express.Multer.File): Promise<Buffer> => {
        try {
          const mimeType = mime.lookup(file.originalname) || file.mimetype;
          const outputSharp = sharp(file.buffer);
          if (mimeType === "image/png") {
            outputSharp.png({ compressionLevel: 9 });
          } else {
            outputSharp.webp({ quality: 80 });
          }
          const resizedImg = await outputSharp.toBuffer();
          return resizedImg;
        } catch (err) {
          throw new UnauthorizedException(getErrorMessage(err));
        }
      },
  },
  {
    provide: "getMime",
    useFactory: () => async (file: Express.Multer.File) => {
      try {
        if (!file || !file.buffer) {
          throw new InternalServerErrorException(
            "Invalid file or missing buffer"
          );
        }

        // Check if buffer is empty
        if (file.buffer.length === 0) {
          throw new InternalServerErrorException("File buffer is empty");
        }

        const mimeType = mime.lookup(file.originalname) || file.mimetype;
        if (!mimeType) {
          console.error("File type detection failed for file:", {
            originalname: file.originalname,
            size: file.size,
            mimetype: file.mimetype,
          });
          throw new InternalServerErrorException(
            "Could not determine file type. Please ensure the file is not corrupted and is in a supported format."
          );
        }

        const ext = mime.extension(mimeType);
        if (!ext) {
          throw new InternalServerErrorException(
            "Could not determine file extension"
          );
        }

        return {
          mime: mimeType,
          ext: ext,
        };
      } catch (err) {
        console.error("Error in getMime:", {
          error: err,
          fileName: file?.originalname,
          fileSize: file?.size,
          fileMimeType: file?.mimetype,
        });

        if (err instanceof InternalServerErrorException) {
          throw err;
        }

        throw new InternalServerErrorException(
          `Failed to process file type: ${err.message || "Unknown error"}`
        );
      }
    },
  },
];
