import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { VendorsController } from "./vendors.controller";
import { VendorsProviders } from "./vendors.provider";
import { VendorsService } from "./vendors.service";

@Module({
  imports: [DatabaseModule],
  controllers: [VendorsController],
  providers: [VendorsService, ...VendorsProviders],
  exports: [VendorsService],
})
export class VendorsModule {}
