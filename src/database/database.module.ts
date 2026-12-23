import { Module } from '@nestjs/common';
import { DemoResetService } from './demo-reset.service.js';
import { MigrationsCheck } from './migrations-check.js';

@Module({ providers: [MigrationsCheck, DemoResetService] })
export class DatabaseModule {}
