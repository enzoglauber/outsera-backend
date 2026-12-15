/** One producer win used to build consecutive intervals. */
export type ProducerWin = {
  producer: string;
  year: number;
};

/** Gap between two consecutive wins of the same producer. */
export type PrizeInterval = {
  producer: string;
  interval: number;
  previousWin: number;
  followingWin: number;
};

/** Shortest and longest consecutive gaps, including every tie. */
export type PrizeIntervalGroups = {
  min: PrizeInterval[];
  max: PrizeInterval[];
};

/**
 * Builds the shortest and longest gaps between consecutive wins.
 * Only neighboring wins count. A producer with a single win is omitted.
 * Ties stay in the list, ordered by the earlier win year and then by name.
 * @returns `min` and `max` groups. Both are empty when no producer won twice.
 * @example
 * const groups = calculatePrizeIntervals([
 *   { producer: 'Ada', year: 2000 },
 *   { producer: 'Ada', year: 2001 },
 * ]);
 */
export function calculatePrizeIntervals(
  wins: readonly ProducerWin[],
): PrizeIntervalGroups {
  const yearsByProducer = new Map<string, number[]>();
  for (const win of wins) {
    const years = yearsByProducer.get(win.producer) ?? [];
    years.push(win.year);
    yearsByProducer.set(win.producer, years);
  }

  const intervals = collectIntervals(yearsByProducer);
  if (intervals.length === 0) {
    return { min: [], max: [] };
  }

  return pickExtremes(intervals);
}

/**
 * Pairs each producer's wins with the next win only.
 * @returns Every consecutive gap, including a gap of zero when two wins share a year.
 * @example
 * const intervals = collectIntervals(new Map([['Ada', [2000, 2000, 2002]]]));
 */
function collectIntervals(
  yearsByProducer: Map<string, number[]>,
): PrizeInterval[] {
  const intervals: PrizeInterval[] = [];
  for (const [producer, years] of yearsByProducer) {
    const ordered = [...years].sort((left, right) => left - right);
    const gaps = ordered.slice(1).map((followingWin, index) => {
      const previousWin = ordered[index] as number;
      return { previousWin, followingWin };
    });
    for (const gap of gaps) {
      intervals.push({
        producer,
        interval: gap.followingWin - gap.previousWin,
        previousWin: gap.previousWin,
        followingWin: gap.followingWin,
      });
    }
  }

  return intervals;
}

/**
 * Keeps every interval that matches the shortest or longest gap.
 * @returns The two groups, each sorted by previous win year and producer name.
 * @example
 * const groups = pickExtremes([
 *   { producer: 'Zoe', interval: 1, previousWin: 1990, followingWin: 1991 },
 *   { producer: 'Amy', interval: 1, previousWin: 1990, followingWin: 1991 },
 * ]);
 */
function pickExtremes(intervals: PrizeInterval[]): PrizeIntervalGroups {
  const distances = intervals.map((interval) => interval.interval);
  const shortest = Math.min(...distances);
  const longest = Math.max(...distances);
  const byYearThenName = (left: PrizeInterval, right: PrizeInterval): number =>
    left.previousWin - right.previousWin ||
    left.producer.localeCompare(right.producer);

  return {
    min: intervals
      .filter((interval) => interval.interval === shortest)
      .sort(byYearThenName),
    max: intervals
      .filter((interval) => interval.interval === longest)
      .sort(byYearThenName),
  };
}
