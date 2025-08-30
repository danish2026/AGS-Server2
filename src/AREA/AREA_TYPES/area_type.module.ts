import { Module } from '@nestjs/common';
import { AreaTypeProvider } from './area_type.provider';
import { AreaTypeController } from './area_type.controller';
import { AreaTypeService } from './area_type.service';

@Module({
  controllers: [AreaTypeController],
  providers: [AreaTypeService, ...AreaTypeProvider],
  exports: [AreaTypeService],
})
export class AreaTypeModule {}
