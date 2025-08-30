import { Inject, Injectable } from '@nestjs/common';
import moment from 'moment';
import { Op, col, fn, literal } from 'sequelize';
import { StudentDetails } from '../../STUDENT_DETAILS/student_details.entity';
import { DataResponseDto } from '../../shared/dto/data-response-dto';
import { SlotBooking } from '../BOOKING_SLOT/slot-booking.entity';
import { DateTrendLog } from '../DATE_TREND_LOG/date_trend_log.entity';
import { Slot } from '../SLOT/slot.entity';
  
@Injectable()
export class AnalyticsReportService {
  constructor(
    @Inject('DateTrendLogRepository') private readonly dateTrendLogModel: typeof DateTrendLog,
    @Inject('SlotBookingRepository') private readonly slotBookingRepository: typeof SlotBooking,
  ) {}

  async getComprehensiveAnalytics(startDate?: string, endDate?: string): Promise<DataResponseDto> {
    try {
      // Default to current month if no dates provided
      const defaultStartDate = startDate || moment().startOf('month').format('YYYY-MM-DD');
      const defaultEndDate = endDate || moment().endOf('month').format('YYYY-MM-DD');

      // Fetch all required data concurrently
      const [
        firstDatePicked,
        firstSlotPicked,
        mostPreferredDate,
        mostPreferredSlot,
        lessPreferredSlot,
        mostPreferredDay,
        lessPreferredDay,
        peakSelectionTime,
        peakSelectionDay,
        slotInterest,
        leadTimePreference,
        repeatVisitorBehavior,
        firstVsFinalBooking,
        cancellationDetails,  
        newStudentInfo,
        manualAppointments
      ] = await Promise.all([
        this.getFirstDatePicked(defaultStartDate, defaultEndDate),
        this.getFirstSlotPicked(defaultStartDate, defaultEndDate),
        this.getMostPreferredDate(defaultStartDate, defaultEndDate),
        this.getMostPreferredSlot(defaultStartDate, defaultEndDate),
        this.getLessPreferredSlot(defaultStartDate, defaultEndDate),
        this.getMostPreferredDayOfWeek(defaultStartDate, defaultEndDate),
        this.getLessPreferredDayOfWeek(defaultStartDate, defaultEndDate),
        this.getPeakSelectionTime(defaultStartDate, defaultEndDate),
        this.getPeakSelectionDay(defaultStartDate, defaultEndDate),
        this.getSlotInterest(defaultStartDate, defaultEndDate),
        this.getLeadTimePreference(defaultStartDate, defaultEndDate),
        this.getRepeatVisitorBehavior(defaultStartDate, defaultEndDate),
        this.getFirstVsFinalBooking(defaultStartDate, defaultEndDate),
        this.getCancellationDetails(defaultStartDate, defaultEndDate),
        this.getNewStudentInfo(defaultStartDate, defaultEndDate),
        this.getManualAppointments(defaultStartDate, defaultEndDate)
      ]);

      const analyticsData = {
        firstDatePicked,
        firstSlotPicked,
        mostPreferredDate,
        mostPreferredSlot,
        lessPreferredSlot,
        mostPreferredDay,
        lessPreferredDay,
        peakSelectionTime,
        peakSelectionDay,
        slotInterest,
        leadTimePreference,
        repeatVisitorBehavior,
        firstVsFinalBooking,
        cancellationDetails,
        newStudentInfo,
        manualAppointments
      };

      return new DataResponseDto(
        analyticsData,
        true,
        'Comprehensive analytics data retrieved successfully'
      );
    } catch (error) {
      console.error('Error retrieving comprehensive analytics:', error);
      throw new Error('Failed to retrieve comprehensive analytics');
    }
  }

  private async getFirstDatePicked(startDate: string, endDate: string) {
    const result:any = await this.dateTrendLogModel.findAll({
      attributes: ['date', [fn('COUNT', col('id')), 'clickCount']],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['date'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 1,
      raw: true
    });
    return result.length ? { date: result[0].date, clicks: parseInt(result[0].clickCount) } : null;
  }

  private async getFirstSlotPicked(startDate: string, endDate: string) {
    const bookings = await this.slotBookingRepository.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] }
      },
      include: [{ model: Slot, as: 'slot', attributes: ['slot_id', 'date', 'start_time', 'end_time'] }],
      raw: true
    });

    const slotCounts: { [key: string]: number } = {};
    bookings.forEach(booking => {
      const slotKey = `${booking['slot.slot_id']}_${booking['slot.date']}_${booking['slot.start_time']}`;
      slotCounts[slotKey] = (slotCounts[slotKey] || 0) + 1;
    });

    const sortedSlots = Object.entries(slotCounts)
      .map(([key, count]) => {
        const [slotId, date, startTime] = key.split('_');
        return { slotId, date, startTime, count };
      })
      .sort((a, b) => b.count - a.count);

    return sortedSlots.length ? sortedSlots[0] : null;
  }

  private async getMostPreferredDate(startDate: string, endDate: string) {
    const result:any = await this.dateTrendLogModel.findAll({
      attributes: ['date', [fn('COUNT', col('id')), 'clickCount']],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['date'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 1,
      raw: true
    });
    return result.length ? { date: result[0].date, clicks: parseInt(result[0].clickCount) } : null;
  }

  private async getMostPreferredSlot(startDate: string, endDate: string) {
    const bookings = await this.slotBookingRepository.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] }
      },
      include: [{ model: Slot, as: 'slot', attributes: ['slot_id', 'date', 'start_time', 'end_time'] }],
      raw: true
    });

    const slotCounts: { [key: string]: number } = {};
    bookings.forEach(booking => {
      const slotKey = `${booking['slot.slot_id']}_${booking['slot.date']}_${booking['slot.start_time']}`;
      slotCounts[slotKey] = (slotCounts[slotKey] || 0) + 1;
    });

    const sortedSlots = Object.entries(slotCounts)
      .map(([key, count]) => {
        const [slotId, date, startTime] = key.split('_');
        return { slotId, date, startTime, count };
      })
      .sort((a, b) => b.count - a.count);

    return sortedSlots.length ? sortedSlots[0] : null;
  }

  private async getLessPreferredSlot(startDate: string, endDate: string) {
    const bookings = await this.slotBookingRepository.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] }
      },
      include: [{ model: Slot, as: 'slot', attributes: ['slot_id', 'date', 'start_time', 'end_time'] }],
      raw: true
    });

    const slotCounts: { [key: string]: number } = {};
    bookings.forEach(booking => {
      const slotKey = `${booking['slot.slot_id']}_${booking['slot.date']}_${booking['slot.start_time']}`;
      slotCounts[slotKey] = (slotCounts[slotKey] || 0) + 1;
    });

    const sortedSlots = Object.entries(slotCounts)
      .map(([key, count]) => {
        const [slotId, date, startTime] = key.split('_');
        return { slotId, date, startTime, count };
      })
      .sort((a, b) => a.count - b.count);

    return sortedSlots.length ? sortedSlots[0] : null;
  }

  private async getMostPreferredDayOfWeek(startDate: string, endDate: string) {
    const result: any = await this.dateTrendLogModel.findAll({
      attributes: [
        [literal('EXTRACT(DOW FROM "date"::DATE)'), 'dayOfWeek'], // Cast to DATE
        [fn('COUNT', col('id')), 'clickCount'],
      ],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['dayOfWeek'], // Use the alias defined in attributes
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 1,
      raw: true,
    });
  
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return result.length
      ? { day: dayNames[result[0].dayOfWeek], clicks: parseInt(result[0].clickCount) }
      : null;
  }

  private async getLessPreferredDayOfWeek(startDate: string, endDate: string) {
    const result: any = await this.dateTrendLogModel.findAll({
      attributes: [
        [literal('EXTRACT(DOW FROM "date"::DATE)'), 'dayOfWeek'], // Cast to DATE
        [fn('COUNT', col('id')), 'clickCount'],
      ],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['dayOfWeek'], // Use the alias defined in attributes
      order: [[fn('COUNT', col('id')), 'ASC']],
      limit: 1,
      raw: true,
    });
  
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return result.length
      ? { day: dayNames[result[0].dayOfWeek], clicks: parseInt(result[0].clickCount) }
      : null;
  }

  private async getPeakSelectionTime(startDate: string, endDate: string) {
    const result: any = await this.dateTrendLogModel.findAll({
      attributes: [
        [literal('EXTRACT(HOUR FROM "created_at"::TIMESTAMP)'), 'hour'], // Use created_at
        [fn('COUNT', col('id')), 'clickCount'],
      ],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['hour'], // Use alias
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 1,
      raw: true,
    });
    return result.length ? { hour: result[0].hour, clicks: parseInt(result[0].clickCount) } : null;
  }

  private async getPeakSelectionDay(startDate: string, endDate: string) {
    const result: any = await this.dateTrendLogModel.findAll({
      attributes: [
        [literal('EXTRACT(DOW FROM "created_at"::TIMESTAMP)'), 'dayOfWeek'], // Use created_at
        [fn('COUNT', col('id')), 'clickCount'],
      ],
      where: { date: { [Op.between]: [startDate, endDate] } },
      group: ['dayOfWeek'], // Use alias
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 1,
      raw: true,
    });
  
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return result.length
      ? { day: dayNames[result[0].dayOfWeek], clicks: parseInt(result[0].clickCount) }
      : null;
  }

  private async getSlotInterest(startDate: string, endDate: string) {
    const bookings = await this.slotBookingRepository.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] }
      },
      include: [{ model: Slot, as: 'slot', attributes: ['slot_id', 'date', 'start_time', 'end_time'] }],
      raw: true
    });

    const slotCounts: { [key: string]: number } = {};
    bookings.forEach(booking => {
      const slotKey = `${booking['slot.slot_id']}_${booking['slot.date']}_${booking['slot.start_time']}`;
      slotCounts[slotKey] = (slotCounts[slotKey] || 0) + 1;
    });

    const averageBookings = bookings.length / Object.keys(slotCounts).length || 0;

    return Object.entries(slotCounts)
      .map(([key, count]) => {
        const [slotId, date, startTime] = key.split('_');
        return {
          slotId,
          date,
          startTime,
          bookings: count,
          preference: count > averageBookings ? 'High' : 'Low'
        };
      })
      .sort((a, b) => b.bookings - a.bookings);
  }

  private async getLeadTimePreference(startDate: string, endDate: string) {
    const bookings = await this.slotBookingRepository.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] }
      },
      include: [{ model: Slot, as: 'slot', attributes: ['date'] }],
      raw: true
    });

    const leadTimes: number[] = bookings.map(booking => {
      const bookingDate = moment(booking.createdAt);
      const slotDate = moment(booking['slot.date']);
      return slotDate.diff(bookingDate, 'days');
    });

    const averageLeadTime = leadTimes.length ? leadTimes.reduce((sum, time) => sum + time, 0) / leadTimes.length : 0;
    return { averageLeadTime: Math.round(averageLeadTime), leadTimes };
  }

  private async getRepeatVisitorBehavior(startDate: string, endDate: string) {
    const result = await this.dateTrendLogModel.findAll({
      attributes: [
        'ip_address',
        [fn('COUNT', col('id')), 'clickCount']
      ],
      where: {
        date: { [Op.between]: [startDate, endDate] },
        ip_address: { [Op.ne]: null }
      },
      group: ['ip_address'],
      raw: true
    });

    const repeatVisitors = result.filter((item:any) => item.clickCount > 1);
    return {
      totalVisitors: result.length,
      repeatVisitors: repeatVisitors.length,
      repeatRate: result.length ? (repeatVisitors.length / result.length) * 100 : 0
    };
  }

  private async getFirstVsFinalBooking(startDate: string, endDate: string) {
    // Assuming first click is logged in DateTrendLog and final booking in SlotBooking
    const dateClicks = await this.dateTrendLogModel.findAll({
      where: { date: { [Op.between]: [startDate, endDate] } },
      attributes: ['date', 'ip_address'],
      raw: true
    });

    const bookings = await this.slotBookingRepository.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] }
      },
      include: [{ model: Slot, as: 'slot', attributes: ['date'] }],
      raw: true
    });

    const ipDateMap: { [key: string]: string } = {};
    dateClicks.forEach(click => {
      if (!ipDateMap[click.ip_address]) {
        ipDateMap[click.ip_address] = click.date;
      }
    });

    let matches = 0;
    let total = 0;
    bookings.forEach((booking:any) => {
      if (booking.ip_address && ipDateMap[booking.ip_address]) {
        total++;
        if (ipDateMap[booking.ip_address] === booking['slot.date']) {
          matches++;
        }
      }
    });

    return {
      totalBookingsWithIp: total,
      matchingFirstAndFinal: matches,
      matchRate: total ? (matches / total) * 100 : 0
    };
  }

  private async getCancellationDetails(startDate: string, endDate: string) {
    const bookings = await this.slotBookingRepository.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] },
        status: ['cancelled', 'expired']
      },
      raw: true
    });

    const manualCancellations = bookings.filter(b => b.status === 'cancelled').length;
    const autoCancellations = bookings.filter(b => b.status === 'expired').length;

    const cancelledStudentIds = bookings.map(b => b.student_id).filter(id => id);
    const rebookings = await this.slotBookingRepository.count({
      where: {
        student_id: { [Op.in]: cancelledStudentIds },
        createdAt: { [Op.between]: [startDate, endDate] },
        status: ['pending', 'completed']
      }
    });

    return {
      manualCancellations,
      autoCancellations,
      totalCancellations: manualCancellations + autoCancellations,
      rebookingsAfterCancellation: rebookings
    };
  }

  private async getNewStudentInfo(startDate: string, endDate: string) {
    const students = await StudentDetails.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] }
      },
      attributes: ['createdAt'],
      raw: true
    });

    const dailyCounts: { [key: string]: number } = {};
    const weeklyCounts: { [key: string]: number } = {};

    students.forEach(student => {
      const date = moment(student.createdAt).format('YYYY-MM-DD');
      const week = moment(student.createdAt).startOf('week').format('YYYY-MM-DD');
      dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      weeklyCounts[week] = (weeklyCounts[week] || 0) + 1;
    });

    return {
      daily: Object.entries(dailyCounts).map(([date, count]) => ({ date, count })),
      weekly: Object.entries(weeklyCounts).map(([week, count]) => ({ week, count }))
    };
  }

  private async getManualAppointments(startDate: string, endDate: string) {
    const bookings = await this.slotBookingRepository.findAll({
      where: {
        createdAt: { [Op.between]: [startDate, endDate] },
        is_on_gate_booking: true
      },
      attributes: ['createdAt'],
      raw: true
    });

    const dailyCounts: { [key: string]: number } = {};
    const weeklyCounts: { [key: string]: number } = {};
    const monthlyCounts: { [key: string]: number } = {};

    bookings.forEach(booking => {
      const date = moment(booking.createdAt).format('YYYY-MM-DD');
      const week = moment(booking.createdAt).startOf('week').format('YYYY-MM-DD');
      const month = moment(booking.createdAt).startOf('month').format('YYYY-MM');
      dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      weeklyCounts[week] = (weeklyCounts[week] || 0) + 1;
      monthlyCounts[month] = (monthlyCounts[month] || 0) + 1;
    });

    return {
      daily: Object.entries(dailyCounts).map(([date, count]) => ({ date, count })),
      weekly: Object.entries(weeklyCounts).map(([week, count]) => ({ week, count })),
      monthly: Object.entries(monthlyCounts).map(([month, count]) => ({ month, count }))
    };
  }
}