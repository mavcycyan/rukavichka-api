import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      // Without PRIVATE_KEY the app does not start
      useFactory: (config: ConfigService) => {
        const secret = config.getOrThrow<string>('PRIVATE_KEY');
        if (!secret) {
          throw new Error('PRIVATE_KEY is empty');
        }
        const expiresIn = (config.get<string>('JWT_EXPIRES_IN') ||
          '24h') as JwtSignOptions['expiresIn'];
        return { secret, signOptions: { expiresIn } };
      },
    }),
  ],
  exports: [AuthService],
})
export class AuthModule {}
