import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiExceptionFilter } from './common/api-exception.filter.js';

export function setupApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new ApiExceptionFilter());

  const origins = app.get(ConfigService).get<string>('CORS_ORIGINS');
  if (origins) {
    app.enableCors({ origin: origins.split(',').map((o) => o.trim()) });
  }
}
