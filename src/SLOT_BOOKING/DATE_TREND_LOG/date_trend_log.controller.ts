import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DateTrendLogQueryDto } from './dto/date_trend_log_query.dto';
import { DateTrendLogService } from './date_trend_log.service';
import { DataResponseDto } from '../../shared/dto/data-response-dto';

@ApiTags('Date Trend Log')
@Controller('date-trends')
export class DateTrendLogController {
  constructor(private readonly dateTrendLogService: DateTrendLogService) {}

  @Get('trends')
  @ApiOperation({ summary: 'Get date trends between start and end dates' })
  @ApiResponse({ 
    status: 200, 
    description: 'Date trends retrieved successfully',
    type: DataResponseDto
  })
  async getDateTrends(@Query() query: DateTrendLogQueryDto) {
    return await this.dateTrendLogService.getDateTrends(query.startDate, query.endDate);
  }


} 