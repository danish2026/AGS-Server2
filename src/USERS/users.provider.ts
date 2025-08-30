import { Provider } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Users } from './users.entity';

export const UsersProviders: Provider[] = [
  {
    provide: 'UsersRepository',
    useValue: Users,
  },
  {
    provide: 'CreateToken',
    useFactory: (jwtService: JwtService) => async (user: Users, fid: number) => {
      try {
        const token = await jwtService.signAsync(
          {
            sub: user.id,
            fid,
          },
          {
            secret: process.env.JWT_SECRET || 'your-default-secret',
            expiresIn: process.env.JWT_EXPIRY || '1h',
          },
        );
        return token;
      } catch (error) {
        return null;
      }
    },
    inject: [JwtService],
  },
  {
    provide: 'CreateVerifyToken',
    useFactory: (jwtService: JwtService) => async (userId: number) => {
      try {
        const token = await jwtService.signAsync(
          { sub: userId },
          {
            secret: process.env.JWT_SECRET || 'your-default-secret',
            expiresIn: process.env.VERIFY_TOKEN_EXPIRY || '15m',
          },
        );
        return token;
      } catch (error) {
        return null;
      }
    },
    inject: [JwtService],
  },
];