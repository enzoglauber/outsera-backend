import { getTableConfig } from 'drizzle-orm/sqlite-core';
import { movies } from './movie.schema.js';

/**
 * Builds the `CREATE TABLE` statement from the Drizzle movies schema.
 * @returns SQL executed on startup so the in-memory database has the movies table.
 * @example
 * const sql = buildCreateMoviesTableSql();
 */
export function buildCreateMoviesTableSql(): string {
  const config = getTableConfig(movies);
  const columns = config.columns.map((column) => {
    const autoIncrement = Boolean(
      (column as { autoIncrement?: boolean }).autoIncrement,
    );
    const parts = [`"${column.name}"`, column.getSQLType()];
    if (column.primary) {
      parts.push('PRIMARY KEY');
    }
    if (autoIncrement) {
      parts.push('AUTOINCREMENT');
    }
    parts.push('NOT NULL');
    return parts.join(' ');
  });

  return `CREATE TABLE IF NOT EXISTS "${config.name}" (${columns.join(', ')})`;
}
