import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import Database from 'better-sqlite3';
import {
  type BetterSQLite3Database,
  drizzle,
} from 'drizzle-orm/better-sqlite3';
import { DATABASE_PATH } from './database.constants.js';
import { buildCreateMoviesTableSql } from './schema-sql.js';

/**
 * Opens SQLite and creates the movies table from the Drizzle schema.
 */
@Injectable()
export class SqliteDatabase implements OnModuleDestroy {
  readonly sqlite: Database.Database;
  readonly db: BetterSQLite3Database;

  /**
   * Opens the database and creates the movies table when it is missing.
   * @returns A connected database handle.
   * @example
   * const database = new SqliteDatabase(':memory:');
   */
  constructor(@Inject(DATABASE_PATH) databasePath: string) {
    this.sqlite = new Database(databasePath);
    this.db = drizzle(this.sqlite);
    this.sqlite.exec(buildCreateMoviesTableSql());
  }

  /**
   * Closes the SQLite connection when the Nest application shuts down.
   * @returns Nothing.
   * @example
   * await sqliteDatabase.onModuleDestroy();
   */
  onModuleDestroy(): void {
    this.sqlite.close();
  }
}
