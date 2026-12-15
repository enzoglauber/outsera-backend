import { describe, expect, it, vi } from 'vitest';
import { MoviesController } from './movies.controller.js';
import type { MoviesService } from './movies.service.js';

describe('MoviesController', () => {
  it('returns the list from the service', async () => {
    const movies = [
      {
        year: 1980,
        title: 'Title',
        studios: 'S',
        producers: 'Ada',
        winner: true,
      },
    ];
    const service = {
      list: vi.fn().mockResolvedValue(movies),
    } as unknown as MoviesService;
    const controller = new MoviesController(service);

    await expect(controller.list()).resolves.toEqual(movies);
    expect(service.list).toHaveBeenCalledOnce();
  });
});
