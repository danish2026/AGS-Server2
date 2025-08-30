import { AssetImages } from './asset_images.entity';

export const assetImagesProviders = [
  {
    provide: 'AssetImagesRepository',
    useValue: AssetImages,
  },
]; 