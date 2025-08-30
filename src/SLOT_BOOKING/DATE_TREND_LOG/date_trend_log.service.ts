import { Injectable, Inject } from '@nestjs/common';
import { Op, Sequelize } from 'sequelize';
import moment from 'moment';
import { DateTrendLog } from './date_trend_log.entity';
import { DataResponseDto } from '../../shared/dto/data-response-dto';

@Injectable()
export class DateTrendLogService {
  constructor(
    @Inject("DateTrendLogRepository")
    private readonly dateTrendLogModel: typeof DateTrendLog
  ) {}

  // OLD SERVICE WITH IP FILTER - COMMENTED OUT
  /*
  async getDateTrends(startDate?: string, endDate?: string): Promise<DataResponseDto> {
    // Default to last 30 days if no dates provided
    const defaultStartDate = startDate || moment().subtract(30, 'days').format('YYYY-MM-DD');
    const defaultEndDate = endDate || moment().format('YYYY-MM-DD');
    
    const trends = await this.getTrendsData(defaultStartDate, defaultEndDate);
    const dateDistribution = await this.getDateDistributionData(defaultStartDate, defaultEndDate);
    const summary = this.calculateSummary(trends);
    
    const result = { trends, dateDistribution, ...summary };
    
    return new DataResponseDto(
      result,
      true,
      'Date preference data retrieved successfully'
    );
  }

  private async getTrendsData(startDate: string, endDate: string) {
    const result = await this.dateTrendLogModel.findAll({
      attributes: [
        'date',
        [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT', Sequelize.col('ip_address'))), 'bookings']
      ],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['date'],
      order: [['date', 'ASC']],
      raw: true
    });
    return this.fillMissingDates(result, startDate, endDate, false);
  }

  private async getDateDistributionData(startDate: string, endDate: string) {
    const result = await this.dateTrendLogModel.findAll({
      attributes: [
        'date',
        [Sequelize.fn('COUNT', Sequelize.fn('DISTINCT', Sequelize.col('ip_address'))), 'bookings']
      ],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['date'],
      order: [[Sequelize.literal('bookings'), 'DESC']], // Order by unique count descending
      limit: 10, // Get top 10
      raw: true
    });
    
    // Add day of week to each result
    return result.map((item: any) => ({
      date: item.date,
      bookings: parseInt(item.bookings),
      dayOfWeek: this.getDayOfWeek(item.date)
    }));
  }

  private fillMissingDates(data: any[], startDate: string, endDate: string, includeDayOfWeek: boolean) {
    const dateMap = new Map();
    data.forEach(item => dateMap.set(item.date, item));

    const result = [];
    const current = new Date(startDate);
    const end = new Date(endDate);

    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      const existing = dateMap.get(dateStr);
      
      if (existing) {
        const item: any = { date: dateStr, bookings: parseInt(existing.bookings) };
        if (includeDayOfWeek) item.dayOfWeek = existing.dayOfWeek || this.getDayOfWeek(dateStr);
        result.push(item);
      } else {
        const item: any = { date: dateStr, bookings: 0 };
        if (includeDayOfWeek) item.dayOfWeek = this.getDayOfWeek(dateStr);
        result.push(item);
      }
      current.setDate(current.getDate() + 1);
    }
    return result;
  }

  private calculateSummary(trends: any[]) {
    const totalViews = trends.reduce((sum, item) => sum + item.bookings, 0);
    const averageViews = totalViews / trends.length;
    const peakEntry = trends.reduce((max, item) => item.bookings > max.bookings ? item : max);
    
    return {
      totalViews,
      averageViews: Math.round(averageViews * 100) / 100,
      peakDate: peakEntry.date,
      peakViews: peakEntry.bookings
    };
  }

  private getDayOfWeek(dateStr: string): string {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const date = new Date(dateStr);
    return days[date.getDay()];
  }
  */

  // NEW SERVICE WITHOUT IP FILTER
  async getDateTrends(startDate?: string, endDate?: string): Promise<DataResponseDto> {
    // Default to current month start and end dates if no dates provided
    const defaultStartDate = startDate || moment().startOf('month').format('YYYY-MM-DD');
    const defaultEndDate = endDate || moment().endOf('month').format('YYYY-MM-DD');
    
    const trends = await this.getTrendsData(defaultStartDate, defaultEndDate);
    const dateDistribution = await this.getDateDistributionData(defaultStartDate, defaultEndDate);
    const summary = this.calculateSummary(trends);
    
    const result = { trends, dateDistribution, ...summary };
    
    return new DataResponseDto(
      result,
      true,
      'Date preference data retrieved successfully'
    );
  }

  private async getTrendsData(startDate: string, endDate: string) {
    const result = await this.dateTrendLogModel.findAll({
      attributes: [
        'date',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'bookings']
      ],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['date'],
      order: [['date', 'ASC']],
      raw: true
    });
    return this.fillMissingDates(result, startDate, endDate, false);
  }

  private async getDateDistributionData(startDate: string, endDate: string) {
    const result = await this.dateTrendLogModel.findAll({
      attributes: [
        'date',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'bookings']
      ],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['date'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('id')), 'DESC']], // Order by count descending
      limit: 10, // Get top 10
      raw: true
    });
    
    // Add day of week to each result
    return result.map((item: any) => ({
      date: item.date,
      bookings: parseInt(item.bookings),
      dayOfWeek: this.getDayOfWeek(item.date)
    }));
  }

  private fillMissingDates(data: any[], startDate: string, endDate: string, includeDayOfWeek: boolean) {
    const dateMap = new Map();
    data.forEach(item => dateMap.set(item.date, item));

    const result = [];
    const current = new Date(startDate);
    const end = new Date(endDate);

    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      const existing = dateMap.get(dateStr);
      
      if (existing) {
        const item: any = { date: dateStr, bookings: parseInt(existing.bookings) };
        if (includeDayOfWeek) item.dayOfWeek = existing.dayOfWeek || this.getDayOfWeek(dateStr);
        result.push(item);
      } else {
        const item: any = { date: dateStr, bookings: 0 };
        if (includeDayOfWeek) item.dayOfWeek = this.getDayOfWeek(dateStr);
        result.push(item);
      }
      current.setDate(current.getDate() + 1);
    }
    return result;
  }

  private calculateSummary(trends: any[]) {
    const totalViews = trends.reduce((sum, item) => sum + item.bookings, 0);
    const averageViews = totalViews / trends.length;
    const peakEntry = trends.reduce((max, item) => item.bookings > max.bookings ? item : max);
    
    return {
      totalViews,
      averageViews: Math.round(averageViews * 100) / 100,
      peakDate: peakEntry.date,
      peakViews: peakEntry.bookings
    };
  }

  private getDayOfWeek(dateStr: string): string {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const date = new Date(dateStr);
    return days[date.getDay()];
  }
} 