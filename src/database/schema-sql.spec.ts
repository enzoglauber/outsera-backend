import { describe, expect, it } from 'vitest';
import { buildCreateMoviesTableSql } from './schema-sql.js';

describe('buildCreateMoviesTableSql', () => {
  it('creates the movies table from the Drizzle schema', () => {
    const sql = buildCreateMoviesTableSql();
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS "movies"');
    expect(sql).toContain('"id" integer PRIMARY KEY AUTOINCREMENT NOT NULL');
    expect(sql).toContain('"year" integer NOT NULL');
    expect(sql).toContain('"title" text NOT NULL');
    expect(sql).toContain('"producers" text NOT NULL');
    expect(sql).toContain('"winner" integer NOT NULL');
  });
});
