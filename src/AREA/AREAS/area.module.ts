import { Module } from '@nestjs/common';
import { AreaProvider } from './area.provider';
import { AreaController } from './area.controller';
import { AreaService } from './area.service';
import { RoomModule } from '../ROOMS/room.module';

@Module({
  controllers: [AreaController],
  providers: [AreaService, ...AreaProvider],
  exports: [AreaService],
  imports: [RoomModule],
})
export class AreaModule {}
