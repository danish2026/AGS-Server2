import * as admin from "firebase-admin";
import { ConfigService } from "../shared/config/config.service";

export const FirebaseProvider = {
  provide: "FIREBASE_ADMIN",
  useFactory: (configService: ConfigService) => {
    try {
      const notificationConfig =
        configService.firebaseConfig as admin.ServiceAccount;

      // Check if required Firebase config is available
      if (
        !notificationConfig.projectId ||
        !notificationConfig.privateKey ||
        !notificationConfig.clientEmail
      ) {
        console.warn(
          "Firebase configuration is incomplete. Firebase Admin SDK will not be initialized."
        );
        return null;
      }

      // Fix the private key formatting - replace escaped newlines with actual newlines
      if (notificationConfig.privateKey) {
        notificationConfig.privateKey = notificationConfig.privateKey.replace(
          /\\n/g,
          "\n"
        );
      }

      // Check if Firebase app is already initialized
      if (admin.apps.length > 0) {
        return admin.apps[0];
      }

      admin.initializeApp({
        credential: admin.credential.cert(notificationConfig),
      });
      return admin;
    } catch (error) {
      console.error("Failed to initialize Firebase Admin SDK:", error.message);
      return null;
    }
  },
  inject: [ConfigService],
};
