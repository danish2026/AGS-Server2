import { PartMaintenanceLog } from './part_maintenance_log.entity';

export const PartMaintenanceLogProviders = [
  { provide: 'PartMaintenanceLogRepository', useValue: PartMaintenanceLog },
]; 