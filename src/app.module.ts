import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { databaseOptions } from './config/database.js';
import { envFilePath } from './config/env.js';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath, isGlobal: true }),
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ...databaseOptions(config),
        autoLoadModels: true,
        // creates missing tables only; existing ones are changed by hand or by migrations
        synchronize: true,
      }),
    }),
    // nodenest:modules
  ],
})
export class AppModule {}
