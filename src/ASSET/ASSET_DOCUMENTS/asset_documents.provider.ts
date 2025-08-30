import { AssetDocuments } from './asset_documents.entity';

export const AssetDocumentsProviders = [
  { provide: 'AssetDocumentsRepository', useValue: AssetDocuments },
]; 