import { resolveDatabasePath } from '@gra/config/paths';
import { Module } from '@nestjs/common';
import { DATABASE_PATH } from './database.constants.js';
import { SqliteDatabase } from './sqlite-database.js';

@Module({
  providers: [
    {
      provide: DATABASE_PATH,
      useFactory: (): string => resolveDatabasePath(),
    },
    SqliteDatabase,
  ],
  exports: [DATABASE_PATH, SqliteDatabase],
})
export class DatabaseModule {}
