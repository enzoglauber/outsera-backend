import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SqliteDatabase } from '../database/sqlite-database.js';
import { CsvMovieParser } from './csv-movie.parser.js';
import { MoviesRepository } from './movies.repository.js';
import { MoviesSeedService } from './movies-seed.service.js';

describe('MoviesSeedService', () => {
  it('loads a csv into the database', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'outsera-seed-'));
    const csvPath = path.join(directory, 'movies.csv');
    writeFileSync(
      csvPath,
      'year;title;studios;producers;winner\n1980;Title;Studio;Ada;yes\n',
      'utf8',
    );
    const database = new SqliteDatabase(':memory:');
    const repository = new MoviesRepository(database);
    const seed = new MoviesSeedService(
      csvPath,
      new CsvMovieParser(),
      repository,
    );

    await seed.onModuleInit();

    expect(repository.findAll()).toEqual([
      {
        year: 1980,
        title: 'Title',
        studios: 'Studio',
        producers: 'Ada',
        winner: true,
      },
    ]);
    database.onModuleDestroy();
  });

  it('stops startup when the csv cannot be read', async () => {
    const database = new SqliteDatabase(':memory:');
    const seed = new MoviesSeedService(
      path.join(tmpdir(), 'missing-movies.csv'),
      new CsvMovieParser(),
      new MoviesRepository(database),
    );

    await expect(seed.onModuleInit()).rejects.toThrow(
      /Unable to read movies CSV/,
    );
    database.onModuleDestroy();
  });

  it('stops startup when the year column is invalid', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'outsera-seed-'));
    const csvPath = path.join(directory, 'movies.csv');
    writeFileSync(
      csvPath,
      'year;title;studios;producers;winner\nnope;Title;Studio;Ada;yes\n',
      'utf8',
    );
    const database = new SqliteDatabase(':memory:');
    const seed = new MoviesSeedService(
      csvPath,
      new CsvMovieParser(),
      new MoviesRepository(database),
    );

    await expect(seed.onModuleInit()).rejects.toThrow(/Invalid year/);
    database.onModuleDestroy();
  });
});
