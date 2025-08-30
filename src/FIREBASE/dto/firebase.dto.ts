import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsNotEmpty, IsString } from "class-validator";

export class SendToTokenDto {
  @ApiProperty({
    description: "FCM token of the target device",
    example: "fcm_token_example_123",
    type: String,
    required: true,
  })
  @IsNotEmpty({ message: "Token is required" })
  @IsString({ message: "Token must be a string" })
  token: string;

  @ApiProperty({
    description: "Title of the push notification",
    example: "Test Notification",
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  title: string;

  @ApiProperty({
    description: "Body content of the push notification",
    example: "This is a test push notification",
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  body: string;

  @ApiProperty({
    description: "Additional data payload for the notification",
    example: { key1: "value1", key2: "value2" },
    type: Object,
    required: false,
  })
  @IsOptional()
  data?: Record<string, string>;

  @ApiProperty({
    description: "URL of the image to display in the notification",
    example: "https://example.com/image.jpg",
    type: String,
    required: false,
  })
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({
    description: "Action to perform when notification is clicked",
    example: "FLUTTER_NOTIFICATION_CLICK",
    type: String,
    required: false,
  })
  @IsOptional()
  clickAction?: string;

  @ApiProperty({
    description: "Time of the notification (ISO string or timestamp)",
    example: "2024-06-01T12:00:00.000Z",
    type: String,
    required: false,
  })
  @IsOptional()
  time?: string;
}
