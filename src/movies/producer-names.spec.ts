import { describe, expect, it } from 'vitest';
import { splitProducers } from './producer-names.js';

describe('splitProducers', () => {
  it('splits on commas and and, and drops blank names', () => {
    expect(splitProducers('Jane Doe, and John Smith')).toEqual([
      'Jane Doe',
      'John Smith',
    ]);
    expect(splitProducers(' and ')).toEqual([]);
    expect(splitProducers(', Ada, and ')).toEqual(['Ada']);
    expect(splitProducers('Sid and Marty Krofft and Jimmy Miller')).toEqual([
      'Sid',
      'Marty Krofft',
      'Jimmy Miller',
    ]);
  });
});
