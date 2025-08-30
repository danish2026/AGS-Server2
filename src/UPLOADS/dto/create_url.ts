import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateUploadSignedUrlDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  extension: string;
}
