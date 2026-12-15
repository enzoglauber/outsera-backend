import { describe, expect, it } from 'vitest';
import { SqliteDatabase } from '../database/sqlite-database.js';
import { MoviesRepository } from './movies.repository.js';
import { PrizeIntervalsService } from './prize-intervals.service.js';

describe('PrizeIntervalsService', () => {
  it('splits winning producers and ignores a single win', async () => {
    const database = new SqliteDatabase(':memory:');
    const repository = new MoviesRepository(database);
    repository.replaceAll([
      {
        year: 1990,
        title: 'One',
        studios: 'S',
        producers: 'Jane Doe, and John Smith',
        winner: true,
      },
      {
        year: 1991,
        title: 'Two',
        studios: 'S',
        producers: 'Jane Doe',
        winner: true,
      },
      {
        year: 1991,
        title: 'Lost',
        studios: 'S',
        producers: 'Jane Doe',
        winner: false,
      },
    ]);
    const service = new PrizeIntervalsService(repository);

    await expect(service.getPrizeIntervals()).resolves.toMatchObject({
      min: [
        {
          producer: 'Jane Doe',
          interval: 1,
          previousWin: 1990,
          followingWin: 1991,
        },
      ],
      max: [
        {
          producer: 'Jane Doe',
          interval: 1,
          previousWin: 1990,
          followingWin: 1991,
        },
      ],
    });
    database.onModuleDestroy();
  });
});
