import { Controller, Get, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AnalyticsQueryDto } from './dto/analytics.dto';
import { AnalyticsReportService } from './analytics-report.service';

@ApiTags('Analytics')
@Controller('analytics')
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsReportService: AnalyticsReportService) {}

  @Get('/comprehensive')
  @ApiOperation({
    summary: 'Get comprehensive analytics for slot bookings and date trends',
    description: 'Provides detailed analytics including first date/slot picked, preferred dates/slots, day preferences, peak selection times, lead time, repeat visitors, and cancellation details'
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getComprehensiveAnalytics(@Query() query: AnalyticsQueryDto) {
    return this.analyticsReportService.getComprehensiveAnalytics(query.startDate,query.endDate);
  }
}