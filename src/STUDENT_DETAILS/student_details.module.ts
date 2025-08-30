import { Module } from "@nestjs/common";
import { StudentDetailsController } from "./student_details.controller";
import { StudentDetailsProviders } from "./student_details.provider";
import { StudentDetailsService } from "./student_details.service";

@Module({
  imports: [],
  controllers: [StudentDetailsController],
  providers: [StudentDetailsService, ...StudentDetailsProviders],
  exports: [StudentDetailsService],
})
export class StudentDetailsModule {}
