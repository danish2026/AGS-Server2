import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { ContractController } from "./contract.controller";
import { ContractProviders } from "./contract.provider";
import { ContractService } from "./contract.service";

@Module({
  imports: [DatabaseModule],
  controllers: [ContractController],
  providers: [ContractService, ...ContractProviders],
  exports: [ContractService],
})
export class ContractModule {}
