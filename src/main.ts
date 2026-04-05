import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupApplication } from './setup-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const settings = setupApplication(app);
  await app.listen(settings.port, '0.0.0.0');
}

void bootstrap();
