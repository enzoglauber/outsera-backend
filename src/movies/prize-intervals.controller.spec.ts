import { describe, expect, it, vi } from 'vitest';
import { PrizeIntervalsController } from './prize-intervals.controller.js';
import type { PrizeIntervalsService } from './prize-intervals.service.js';

describe('PrizeIntervalsController', () => {
  it('returns intervals from the service', async () => {
    const body = { min: [], max: [] };
    const service = {
      getPrizeIntervals: vi.fn().mockResolvedValue(body),
    } as unknown as PrizeIntervalsService;
    const controller = new PrizeIntervalsController(service);

    await expect(controller.getPrizeIntervals()).resolves.toEqual(body);
    expect(service.getPrizeIntervals).toHaveBeenCalledOnce();
  });
});
