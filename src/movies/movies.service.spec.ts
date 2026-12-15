import { describe, expect, it } from 'vitest';
import { SqliteDatabase } from '../database/sqlite-database.js';
import { MoviesRepository } from './movies.repository.js';
import { MoviesService } from './movies.service.js';

describe('MoviesService', () => {
  it('lists nominees and winners', async () => {
    const database = new SqliteDatabase(':memory:');
    const repository = new MoviesRepository(database);
    repository.replaceAll([
      {
        year: 1980,
        title: 'Lost',
        studios: 'S',
        producers: 'Bea',
        winner: false,
      },
    ]);
    const service = new MoviesService(repository);

    await expect(service.list()).resolves.toEqual([
      {
        year: 1980,
        title: 'Lost',
        studios: 'S',
        producers: 'Bea',
        winner: false,
      },
    ]);
    database.onModuleDestroy();
  });
});
