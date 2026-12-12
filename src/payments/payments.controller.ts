import { Body, Controller, Get, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Access, CurrentAccess } from '../access/access.decorators.js';
import { AccessContext } from '../access/policy.js';
import { ok, okList } from '../common/api-response.js';
import { PaymentsQueryDto } from './dto/payments-query.dto.js';
import { SavePaymentDto } from './dto/save-payment.dto.js';
import { PaymentsService } from './payments.service.js';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Access('payment', 'list')
  @Get()
  async getRows(
    @Query() query: PaymentsQueryDto,
    @CurrentAccess() access: AccessContext,
  ) {
    return okList(await this.paymentsService.getRows(query, access));
  }

  @Access('payment', 'update')
  @Put()
  async save(@Body() dto: SavePaymentDto) {
    return ok(await this.paymentsService.save(dto), 'Оплату збережено');
  }
}
