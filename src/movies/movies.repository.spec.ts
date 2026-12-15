import { describe, expect, it } from 'vitest';
import { SqliteDatabase } from '../database/sqlite-database.js';
import { MoviesRepository } from './movies.repository.js';

function openRepository(): {
  database: SqliteDatabase;
  movies: MoviesRepository;
} {
  const database = new SqliteDatabase(':memory:');
  return { database, movies: new MoviesRepository(database) };
}

describe('MoviesRepository', () => {
  it('replaces rows and reads wins separately from nominees', () => {
    const { database, movies } = openRepository();
    movies.replaceAll([
      {
        year: 1980,
        title: 'Won',
        studios: 'Studio',
        producers: 'Ada',
        winner: true,
      },
      {
        year: 1980,
        title: 'Lost',
        studios: 'Studio, Inc',
        producers: 'Bea',
        winner: false,
      },
    ]);

    expect(movies.findWins()).toEqual([{ year: 1980, producers: 'Ada' }]);
    expect(movies.findAll()).toEqual([
      {
        year: 1980,
        title: 'Won',
        studios: 'Studio',
        producers: 'Ada',
        winner: true,
      },
      {
        year: 1980,
        title: 'Lost',
        studios: 'Studio, Inc',
        producers: 'Bea',
        winner: false,
      },
    ]);

    movies.replaceAll([]);
    expect(movies.findAll()).toEqual([]);
    database.onModuleDestroy();
  });
});
