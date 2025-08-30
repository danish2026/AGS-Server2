import { Module } from "@nestjs/common";
import { SlotService } from "./slot.service";
import { SlotController } from "./slot.controller";
import { SlotProvider } from "./slot.provider";

@Module({
  controllers: [SlotController],
  providers: [SlotService, ...SlotProvider],
  exports: [SlotService],
})
export class SlotModule {}
