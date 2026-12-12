import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Group } from '../groups/groups.model.js';
import { User } from '../users/users.model.js';
import { PaymentsController } from './payments.controller.js';
import { Payment } from './payments.model.js';
import { PaymentsService } from './payments.service.js';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService],
  imports: [SequelizeModule.forFeature([Payment, User, Group])],
})
export class PaymentsModule {}
