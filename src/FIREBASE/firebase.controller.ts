import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { ApiOperation, ApiTags, ApiResponse, ApiBody } from "@nestjs/swagger";
import { DataResponseDto } from "../shared/dto/data-response-dto";
import { SendToTokenDto } from "./dto/firebase.dto";
import { FirebaseService, PushNotificationPayload } from "./firebase.service";

@Controller("firebase-public")
@ApiTags("Firebase Public")
export class FirebasePublicController {
  constructor(private readonly firebaseService: FirebaseService) {}

  @Post("test-notification")
  @ApiOperation({
    summary: "Send a test push notification",
    description:
      "Sends a test push notification to a specified device using Firebase Cloud Messaging (FCM).",
  })
  @ApiBody({ type: SendToTokenDto })
  @ApiResponse({
    status: 200,
    description: "Push notification sent successfully",
    type: DataResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: "Bad request - invalid input",
  })
  @HttpCode(HttpStatus.OK)
  async sendTestNotification(@Body() dto: SendToTokenDto) {
    console.log("Received notification request:", {
      token: dto.token,
      title: dto.title,
      body: dto.body,
      time: dto.time,
    });

    if (!dto.token) {
      return new DataResponseDto(null, false, "FCM token is required");
    }

    const testPayload: PushNotificationPayload = {
      title: dto.title || "Test Notification",
      body: dto.body || "This is a test push notification from AGS Server",
      data: {
        type: "test",
        timestamp: dto.time || new Date().toISOString(),
        ...dto.data,
      },
      imageUrl: dto.imageUrl,
      clickAction: dto.clickAction || "FLUTTER_NOTIFICATION_CLICK",
    };

    const result = await this.firebaseService.sendToToken(
      dto.token,
      testPayload
    );

    if (result.success) {
      return new DataResponseDto(
        {
          ...result,
          payload: testPayload,
        },
        true,
        "Test notification sent successfully"
      );
    } else {
      return new DataResponseDto(
        {
          ...result,
          payload: testPayload,
        },
        false,
        `Failed to send test notification: ${result.error}`
      );
    }
  }
}
