import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';
import { isISO8601 } from 'class-validator';

// A date in the path: YYYY-MM-DD that exists in the calendar
@Injectable()
export class DatePipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !isISO8601(value, { strict: true })
    ) {
      throw new BadRequestException('Дата має бути у форматі РРРР-ММ-ДД');
    }
    return value;
  }
}
