import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { dropSeedDatabase, runDropSeedCli } from './drop-seed.js';

const originalDatabase = process.env.DATABASE_PATH;

afterEach(() => {
  if (originalDatabase === undefined) {
    delete process.env.DATABASE_PATH;
  } else {
    process.env.DATABASE_PATH = originalDatabase;
  }
});

describe('dropSeedDatabase', () => {
  it('does nothing for an in-memory database', () => {
    expect(() => dropSeedDatabase(':memory:')).not.toThrow();
  });

  it('does nothing when the file is already gone', () => {
    expect(() =>
      dropSeedDatabase(path.join(tmpdir(), 'missing-movies.sqlite')),
    ).not.toThrow();
  });

  it('drops the movies table and deletes the file', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'outsera-'));
    const databasePath = path.join(directory, 'movies.sqlite');
    const sqlite = new Database(databasePath);
    sqlite.exec('CREATE TABLE movies (id integer primary key)');
    sqlite.close();

    dropSeedDatabase(databasePath);

    expect(existsSync(databasePath)).toBe(false);
  });

  it('uses the configured path when the cli entrypoint matches', () => {
    delete process.env.DATABASE_PATH;
    const moduleUrl = pathToFileURL(path.join(tmpdir(), 'drop-seed.ts')).href;
    runDropSeedCli('', moduleUrl);
    runDropSeedCli(path.join(tmpdir(), 'other.ts'), moduleUrl);
    expect(() =>
      runDropSeedCli(fileURLToPath(moduleUrl), moduleUrl),
    ).not.toThrow();
  });
});
