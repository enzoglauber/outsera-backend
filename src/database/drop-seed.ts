import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import Database from 'better-sqlite3';
import { resolveDatabasePath } from '../config/paths.js';

/**
 * Drops the movies table and deletes a file-backed SQLite database.
 * In-memory databases are skipped because they disappear with the process.
 * @returns Nothing.
 * @example
 * dropSeedDatabase('./data/movies.sqlite');
 */
export function dropSeedDatabase(databasePath = resolveDatabasePath()): void {
  if (databasePath === ':memory:' || !existsSync(databasePath)) {
    return;
  }

  const sqlite = new Database(databasePath);
  sqlite.exec('DROP TABLE IF EXISTS "movies"');
  sqlite.close();
  rmSync(databasePath);
}

/**
 * Runs the drop when this file is the process entrypoint.
 * @returns Nothing.
 * @example
 * runDropSeedCli(process.argv[1], import.meta.url);
 */
export function runDropSeedCli(
  invokedFrom: string | undefined = process.argv[1],
  moduleUrl: string = import.meta.url,
): void {
  if (!invokedFrom) {
    return;
  }

  const invokedUrl = pathToFileURL(path.resolve(invokedFrom)).href;
  if (invokedUrl !== moduleUrl) {
    return;
  }

  dropSeedDatabase();
}

runDropSeedCli();
