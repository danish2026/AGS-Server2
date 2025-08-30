import { Injectable, Inject, UnauthorizedException } from "@nestjs/common";
import * as admin from "firebase-admin";
import { DecodedIdToken } from "firebase-admin/lib/auth/token-verifier";

export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
  clickAction?: string;
}

export interface PushNotificationResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

@Injectable()
export class FirebaseService {
  constructor(
    @Inject("FIREBASE_ADMIN")
    private readonly firebaseAdmin: admin.app.App | null
  ) {}

  async sendToToken(token: string, payload: any) {
    try {
      console.log("token--", token);
      if (!this.firebaseAdmin) {
        throw new UnauthorizedException(
          "Firebase Admin SDK is not initialized."
        );
      }

      const message: admin.messaging.Message = {
        token,
        notification: {
          title: payload.title,
          body: payload.body,
          imageUrl: payload.imageUrl,
        },
        data: payload.data,
        android: {
          notification: {
            clickAction: payload.clickAction,
          },
        },
        apns: {
          payload: {
            aps: {
              "mutable-content": 1,
            },
          },
        },
      };

      const response = await this.firebaseAdmin.messaging().send(message);

      return {
        success: true,
        messageId: response,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async sendToTopic(
    topic: string,
    payload: PushNotificationPayload
  ): Promise<PushNotificationResponse> {
    try {
      if (!this.firebaseAdmin) {
        throw new UnauthorizedException(
          "Firebase Admin SDK is not initialized."
        );
      }

      const message: admin.messaging.Message = {
        topic,
        notification: {
          title: payload.title,
          body: payload.body,
          imageUrl: payload.imageUrl,
        },
        data: payload.data,
        android: {
          notification: {
            clickAction: payload.clickAction,
          },
        },
        apns: {
          payload: {
            aps: {
              "mutable-content": 1,
            },
          },
        },
      };

      const response = await this.firebaseAdmin.messaging().send(message);

      return {
        success: true,
        messageId: response,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
