import { registerAs } from '@nestjs/config';

export const databaseConfig = registerAs('database', () => ({
  uri:
    process.env.MONGODB_URI ??
    'mongodb://localmatch:localmatch@localhost:27017/localmatch-ai?authSource=admin',
}));
