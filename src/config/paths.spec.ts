import { afterEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_MOVIES_CSV_PATH,
  resolveDatabasePath,
  resolveMoviesCsvPath,
  resolvePort,
} from './paths.js';

const originalCsv = process.env.MOVIES_CSV_PATH;
const originalDatabase = process.env.DATABASE_PATH;

afterEach(() => {
  if (originalCsv === undefined) {
    delete process.env.MOVIES_CSV_PATH;
  } else {
    process.env.MOVIES_CSV_PATH = originalCsv;
  }
  if (originalDatabase === undefined) {
    delete process.env.DATABASE_PATH;
  } else {
    process.env.DATABASE_PATH = originalDatabase;
  }
});

describe('resolveMoviesCsvPath', () => {
  it('prefers a csv argument over the environment', () => {
    process.env.MOVIES_CSV_PATH = 'from-env.csv';
    expect(
      resolveMoviesCsvPath(['node', 'main.js', '--csv=from-arg.csv']),
    ).toBe('from-arg.csv');
  });

  it('ignores an empty csv argument and uses the environment', () => {
    process.env.MOVIES_CSV_PATH = 'from-env.csv';
    expect(resolveMoviesCsvPath(['node', '--csv='])).toBe('from-env.csv');
  });

  it('ignores a blank environment value and uses the proposal seed', () => {
    process.env.MOVIES_CSV_PATH = '   ';
    expect(resolveMoviesCsvPath(['node'])).toBe(DEFAULT_MOVIES_CSV_PATH);
  });
});

describe('resolveDatabasePath', () => {
  it('uses memory when the environment is unset', () => {
    delete process.env.DATABASE_PATH;
    expect(resolveDatabasePath()).toBe(':memory:');
  });

  it('uses the file path from the environment', () => {
    process.env.DATABASE_PATH = 'data/movies.sqlite';
    expect(resolveDatabasePath()).toBe('data/movies.sqlite');
  });

  it('uses memory when the environment is blank', () => {
    process.env.DATABASE_PATH = '  ';
    expect(resolveDatabasePath()).toBe(':memory:');
  });
});

describe('resolvePort', () => {
  it('falls back to 3000', () => {
    expect(resolvePort({})).toBe(3000);
    expect(resolvePort({ PORT: '   ' })).toBe(3000);
  });

  it('reads a numeric port', () => {
    expect(resolvePort({ PORT: '0' })).toBe(0);
  });
});
