import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GenerateDownloadSignedUrl {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;
}
