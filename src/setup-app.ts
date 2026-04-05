import { ValidationPipe, type INestApplication } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { Logger } from 'nestjs-pino';
import { appConfig } from './config/app.config';
import { setupSwagger } from './infrastructure/docs/swagger';

export function setupApplication(app: INestApplication): ConfigType<typeof appConfig> {
  const logger = app.get(Logger);
  const settings = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);

  app.useLogger(logger);
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      forbidUnknownValues: true,
    }),
  );

  setupSwagger(app, settings.swaggerPath);
  return settings;
}
