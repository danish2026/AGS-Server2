import { Module } from '@nestjs/common';
import { RoomController } from './room.controller';
import { RoomService } from './room.service';
import { RoomProvider } from './room.provider';

@Module({
  controllers: [RoomController],
  providers: [RoomService, ...RoomProvider],
  exports: [RoomService],
})
export class RoomModule {} 