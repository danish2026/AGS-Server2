import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { DateTrendLogController } from './date_trend_log.controller';
import { DateTrendLogService } from './date_trend_log.service';
import { dateTrendLogProvider } from './date_trend_log.provider';

@Module({
  imports: [DatabaseModule],
  controllers: [DateTrendLogController],
  providers: [DateTrendLogService, ...dateTrendLogProvider],
  exports: [DateTrendLogService],
})
export class DateTrendLogModule {} 