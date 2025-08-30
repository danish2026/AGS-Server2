import { AssetAssignment } from './asset_assignment.entity';

export const AssetAssignmentProviders = [
  { provide: 'AssetAssignmentRepository', useValue: AssetAssignment },
]; 