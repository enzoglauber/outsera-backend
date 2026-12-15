import { describe, expect, it } from 'vitest';
import { calculatePrizeIntervals } from './prize-interval.js';

describe('calculatePrizeIntervals', () => {
  it('returns empty lists when nobody won twice', () => {
    expect(calculatePrizeIntervals([{ producer: 'Once', year: 2000 }])).toEqual(
      { min: [], max: [] },
    );
    expect(calculatePrizeIntervals([])).toEqual({ min: [], max: [] });
  });

  it('keeps only consecutive pairs and an interval of zero', () => {
    expect(
      calculatePrizeIntervals([
        { producer: 'Pat', year: 2000 },
        { producer: 'Pat', year: 2002 },
        { producer: 'Pat', year: 2005 },
      ]),
    ).toEqual({
      min: [
        { producer: 'Pat', interval: 2, previousWin: 2000, followingWin: 2002 },
      ],
      max: [
        { producer: 'Pat', interval: 3, previousWin: 2002, followingWin: 2005 },
      ],
    });

    expect(
      calculatePrizeIntervals([
        { producer: 'Pat', year: 2000 },
        { producer: 'Pat', year: 2000 },
      ]),
    ).toEqual({
      min: [
        { producer: 'Pat', interval: 0, previousWin: 2000, followingWin: 2000 },
      ],
      max: [
        { producer: 'Pat', interval: 0, previousWin: 2000, followingWin: 2000 },
      ],
    });
  });

  it('keeps every tie and sorts by previous win, then name', () => {
    const groups = calculatePrizeIntervals([
      { producer: 'Zoe', year: 2005 },
      { producer: 'Zoe', year: 2006 },
      { producer: 'Amy', year: 2000 },
      { producer: 'Amy', year: 2001 },
      { producer: 'Cara', year: 1980 },
      { producer: 'Cara', year: 2000 },
      { producer: 'Bea', year: 1980 },
      { producer: 'Bea', year: 2000 },
    ]);

    expect(groups.min).toEqual([
      { producer: 'Amy', interval: 1, previousWin: 2000, followingWin: 2001 },
      { producer: 'Zoe', interval: 1, previousWin: 2005, followingWin: 2006 },
    ]);
    expect(groups.max).toEqual([
      { producer: 'Bea', interval: 20, previousWin: 1980, followingWin: 2000 },
      { producer: 'Cara', interval: 20, previousWin: 1980, followingWin: 2000 },
    ]);
  });

  it('can place the same producer in min and max for different pairs', () => {
    expect(
      calculatePrizeIntervals([
        { producer: 'Pat', year: 2000 },
        { producer: 'Pat', year: 2001 },
        { producer: 'Pat', year: 2010 },
      ]),
    ).toEqual({
      min: [
        { producer: 'Pat', interval: 1, previousWin: 2000, followingWin: 2001 },
      ],
      max: [
        { producer: 'Pat', interval: 9, previousWin: 2001, followingWin: 2010 },
      ],
    });
  });
});
