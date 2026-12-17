import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AccessModule } from './access/access.module.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { AuthModule } from './auth/auth.module.js';
import { databaseOptions } from './config/database.js';
import { envFilePath } from './config/env.js';
import { GroupsModule } from './groups/groups.module.js';
import { HolidaysModule } from './holidays/holidays.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { StaffModule } from './staff/staff.module.js';
import { UsersModule } from './users/users.module.js';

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
    AccessModule,
    AuthModule,
    UsersModule,
    GroupsModule,
    PaymentsModule,
    AttendanceModule,
    HolidaysModule,
    StaffModule,
    InventoryModule,
    // nodenest:modules
  ],
})
export class AppModule {}
