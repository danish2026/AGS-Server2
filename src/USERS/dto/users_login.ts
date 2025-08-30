import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEmail } from 'class-validator';

export class LoginUsersDto {
  @ApiProperty({ required: true, description: 'User email for login' })
  @IsNotEmpty()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  readonly email: string;

  @ApiProperty({ required: true, description: 'User password' })
  @IsNotEmpty()
  @IsString()
  readonly password: string;
}