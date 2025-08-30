import { DateTrendLog } from "./date_trend_log.entity";

export const dateTrendLogProvider = [
  {
    provide: "DateTrendLogRepository",
    useValue: DateTrendLog,
  },
]; 