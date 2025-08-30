import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { VendorCategoriesController } from "./vendor_categories.controller";
import { VendorCategoriesProviders } from "./vendor_categories.provider";
import { VendorCategoriesService } from "./vendor_categories.service";

@Module({
  imports: [DatabaseModule],
  controllers: [VendorCategoriesController],
  providers: [VendorCategoriesService, ...VendorCategoriesProviders],
  exports: [VendorCategoriesService],
})
export class VendorCategoriesModule {} 