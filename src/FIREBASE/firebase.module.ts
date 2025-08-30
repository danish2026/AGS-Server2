import { Module } from "@nestjs/common";
import { SharedModule } from "../shared/shared.module";
import { FirebasePublicController } from "./firebase.controller";
import { FirebaseProvider } from "./firebase.provider";
import { FirebaseService } from "./firebase.service";

@Module({
  imports: [SharedModule],
  controllers: [FirebasePublicController],
  providers: [FirebaseService, FirebaseProvider],
  exports: ["FIREBASE_ADMIN", FirebaseService],
})
export class FirebaseModule {}
