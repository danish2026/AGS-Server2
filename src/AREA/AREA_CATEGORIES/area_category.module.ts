import { Module } from "@nestjs/common";
import { AreaCategoryController } from "./area_category.controller";
import { AreaCategoryProvider } from "./area_category.provider";
import { AreaCategoryService } from "./area_category.service";

@Module({
  controllers: [AreaCategoryController],
  providers: [AreaCategoryService, ...AreaCategoryProvider],
  exports: [AreaCategoryService],
})
export class AreaCategoryModule {}
