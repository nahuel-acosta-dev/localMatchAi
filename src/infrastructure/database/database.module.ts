import { DynamicModule, Module } from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { databaseConfig } from '../../config/database.config';

@Module({})
export class DatabaseModule {
  static register(): DynamicModule {
    const isTestEnvironment = process.env.NODE_ENV === 'test';

    if (isTestEnvironment) {
      return {
        module: DatabaseModule,
      };
    }

    return {
      module: DatabaseModule,
      imports: [
        MongooseModule.forRootAsync({
          inject: [databaseConfig.KEY],
          useFactory: (config: ConfigType<typeof databaseConfig>) => ({
            uri: config.uri,
          }),
        }),
      ],
    };
  }
}
