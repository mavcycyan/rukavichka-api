import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  ForbiddenException,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError,
} from 'sequelize';
import { BusinessError } from './api-response.js';

// Every error leaves the API as { success: false, message }
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(error: unknown, host: ArgumentsHost) {
    const [status, message] = this.describe(error);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(status)
      .json({ success: false, message });
  }

  private describe(error: unknown): [number, string] {
    if (error instanceof BusinessError) {
      return [200, error.message];
    }
    // the front end knows this text
    if (error instanceof ForbiddenException) {
      return [403, 'Access Denied'];
    }
    if (error instanceof HttpException) {
      return [error.getStatus(), this.textOf(error)];
    }
    // two requests at once: the check in the service passed for both
    if (error instanceof UniqueConstraintError) {
      return [200, 'Такий запис уже існує'];
    }
    if (error instanceof ForeignKeyConstraintError) {
      return [400, 'Запис посилається на неіснуючий або використовується'];
    }
    if (error instanceof ValidationError) {
      return [400, error.errors.map((e) => e.message).join('; ')];
    }
    this.logger.error(error instanceof Error ? error.stack : error);
    return [500, 'Внутрішня помилка сервера'];
  }

  // ValidationPipe gives a list of messages
  private textOf(error: HttpException): string {
    const body = error.getResponse();
    const message =
      typeof body === 'string' ? body : (body as { message?: unknown }).message;
    return Array.isArray(message)
      ? message.join('; ')
      : String(message ?? error.message);
  }
}
