import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { ContractWarrantyController } from "./contract_warranty.controller";
import { ContractWarrantyService } from "./contract_warranty.service";
import { ContractWarrantyProviders } from "./contract_warranty.provider";

@Module({
  imports: [DatabaseModule],
  controllers: [ContractWarrantyController],
  providers: [ContractWarrantyService, ...ContractWarrantyProviders],
  exports: [ContractWarrantyService],
})
export class ContractWarrantyModule {}
