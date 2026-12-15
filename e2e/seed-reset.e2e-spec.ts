import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { INestApplication } from '@nestjs/common';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { dropSeedDatabase } from '../src/database/drop-seed.js';
import { createApp } from './create-app.js';

describe('db:drop', () => {
  let app: INestApplication | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
    delete process.env.MOVIES_CSV_PATH;
    delete process.env.DATABASE_PATH;
  });

  it('removes the seeded movies table and the sqlite file', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'outsera-drop-'));
    const databasePath = path.join(directory, 'movies.sqlite');
    process.env.MOVIES_CSV_PATH = path.join(
      'e2e',
      'fixtures',
      'header-only.csv',
    );
    process.env.DATABASE_PATH = databasePath;
    app = await createApp();
    await app.close();
    app = undefined;

    const before = new Database(databasePath);
    const tablesBefore = before
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'movies'",
      )
      .all();
    before.close();
    expect(tablesBefore).toHaveLength(1);

    dropSeedDatabase(databasePath);

    expect(existsSync(databasePath)).toBe(false);
  });
});
