import { Module } from '@nestjs/common';
import { MigrationsCheck } from './migrations-check.js';

@Module({ providers: [MigrationsCheck] })
export class DatabaseModule {}
