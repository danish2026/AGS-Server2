import { ApiProperty } from '@nestjs/swagger';
import { 
  IsNotEmpty, 
  IsString, 
  IsOptional, 
  IsEmail, 
  IsBoolean, 
  IsDateString, 
  IsUUID,
  MinLength,
  IsObject,
  IsIn
} from 'class-validator';

export class CreateUsersDto {
  @ApiProperty({ 
    required: true, 
    description: 'Institution UUID this user belongs to',
    type: 'string',
    format: 'uuid'
  })
  @IsNotEmpty()
  @IsUUID('4')
  readonly institution_id: string;

  @ApiProperty({ 
    required: true, 
    description: 'Role UUID this user belongs to',
    type: 'string',
    format: 'uuid'
  })
  @IsNotEmpty()
  @IsUUID('4')
  readonly role_id: string;

  @ApiProperty({ 
    required: true, 
    description: 'User\'s first name' 
  })
  @IsNotEmpty()
  @IsString()
  readonly first_name: string;

  @ApiProperty({ 
    required: false, 
    description: 'User\'s middle name' 
  })
  @IsOptional()
  @IsString()
  readonly middle_name?: string;

  @ApiProperty({ 
    required: true, 
    description: 'User\'s last name' 
  })
  @IsNotEmpty()
  @IsString()
  readonly last_name: string;

  @ApiProperty({ 
    required: true, 
    description: 'Email address - must be unique' 
  })
  @IsNotEmpty()
  @IsEmail()
  readonly email: string;

  @ApiProperty({ 
    required: true, 
    description: 'Password (min 8 characters)',
    minLength: 8
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  readonly password: string;

  @ApiProperty({ 
    required: false, 
    description: 'Phone number' 
  })
  @IsOptional()
  @IsString()
  readonly phone?: string;

  @ApiProperty({ 
    required: false, 
    description: 'Date of birth' 
  })
  @IsOptional()
  @IsDateString()
  readonly date_of_birth?: Date;

  @ApiProperty({ 
    required: false,
    description: 'Gender',
    enum: ['male', 'female', 'other', 'prefer_not_to_say']
  })
  @IsOptional()
  @IsString()
  @IsIn(['male', 'female', 'other', 'prefer_not_to_say'])
  readonly gender?: string;

  @ApiProperty({ 
    required: false, 
    description: 'Profile photo URL/path' 
  })
  @IsOptional()
  readonly profile_photo?: string;

  @ApiProperty({ 
    required: false, 
    description: 'Professional designation/title' 
  })
  @IsOptional()
  @IsString()
  readonly designation?: string;

  @ApiProperty({ 
    required: false, 
    description: 'User address' 
  })
  @IsOptional()
  @IsString()
  readonly address?: string;

  @ApiProperty({ 
    required: false, 
    description: 'City' 
  })
  @IsOptional()
  @IsString()
  readonly city?: string;

  @ApiProperty({ 
    required: false, 
    description: 'State/province' 
  })
  @IsOptional()
  @IsString()
  readonly state?: string;

  @ApiProperty({ 
    required: false, 
    description: 'Country' 
  })
  @IsOptional()
  @IsString()
  readonly country?: string;

  @ApiProperty({ 
    required: false, 
    description: 'ZIP/postal code' 
  })
  @IsOptional()
  @IsString()
  readonly zip_code?: string;

  @ApiProperty({ 
    required: false, 
    description: 'Brief biographical info' 
  })
  @IsOptional()
  @IsString()
  readonly bio?: string;

  @ApiProperty({ 
    required: false, 
    description: 'Additional custom metadata' 
  })
  @IsOptional()
  @IsObject()
  readonly meta_data?: object;

  @ApiProperty({ 
    required: false, 
    description: 'Whether email has been verified',
    default: false
  })
  @IsOptional()
  @IsBoolean()
  readonly email_verified?: boolean;

  @ApiProperty({ 
    required: false, 
    description: 'Whether the user account is active',
    default: true
  })
  @IsOptional()
  @IsBoolean()
  readonly is_active?: boolean;

  @ApiProperty({ 
    required: false, 
    description: 'FCM token for push notifications' 
  })
  @IsOptional()
  @IsString()
  readonly FCM_token?: string;
}