import { AreaType } from './area_type.entity';

export const AreaTypeProvider = [
  {
    provide: 'AREA_TYPE_REPOSITORY',
    useValue: AreaType,
  },
];
