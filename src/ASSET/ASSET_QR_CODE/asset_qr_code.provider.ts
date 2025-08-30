import { AssetQrCode } from "./asset_qr_code.entity";

export const AssetQrCodeProviders = [
  { provide: "AssetQrCodeRepository", useValue: AssetQrCode },
];
