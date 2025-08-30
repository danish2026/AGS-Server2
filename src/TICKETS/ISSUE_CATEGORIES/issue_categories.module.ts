import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { IssueCategoriesController } from "./issue_categories.controller";
import { issueCategoriesProvider } from "./issue_categories.provider";
import { IssueCategoriesService } from "./issue_categories.service";

@Module({
  imports: [DatabaseModule],
  controllers: [IssueCategoriesController],
  providers: [IssueCategoriesService, ...issueCategoriesProvider],
  exports: [IssueCategoriesService],
})
export class IssueCategoriesModule {}
