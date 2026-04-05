import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { appConfig } from './config/app.config';
import { databaseConfig } from './config/database.config';
import { validateEnv } from './config/env.validation';
import { ChatModule } from './modules/chat/chat.module';
import { CriteriaModule } from './modules/criteria/criteria.module';
import { PlacesModule } from './modules/places/places.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { AppLoggerModule } from './infrastructure/logger/logger.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
      load: [appConfig, databaseConfig],
    }),
    AppLoggerModule,
    DatabaseModule.register(),
    ChatModule,
    PlacesModule,
    CriteriaModule,
  ],
})
export class AppModule {}
