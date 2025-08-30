import { PartReplacementLog } from './part_replacement_log.entity';

export const PartReplacementLogProviders = [
  { provide: 'PartReplacementLogRepository', useValue: PartReplacementLog },
]; 