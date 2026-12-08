import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { NODE_ENV } from './config/env.js';
import { setupApp } from './setup-app.js';

async function start() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  setupApp(app);

  if (NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Рукавичка API')
      .setVersion('1.0.0')
      .addBearerAuth()
      .build();
    SwaggerModule.setup(
      '/api/docs',
      app,
      SwaggerModule.createDocument(app, config),
    );
  }

  const port = app.get(ConfigService).get<string>('PORT') ?? 5000;
  await app.listen(port);
  new Logger('Bootstrap').log(`Server started on port ${port} (${NODE_ENV})`);
}

void start();
