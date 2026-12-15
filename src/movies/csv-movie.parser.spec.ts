import { describe, expect, it } from 'vitest';
import { CsvMovieParser } from './csv-movie.parser.js';

const parser = new CsvMovieParser();

describe('CsvMovieParser', () => {
  it('returns no rows for a blank file', () => {
    expect(parser.parse('  \n')).toEqual([]);
  });

  it('returns no rows when the file has only the header', () => {
    expect(parser.parse('year;title;studios;producers;winner\n')).toEqual([]);
  });

  it('parses a quoted title and a producers cell that contains a comma and and', () => {
    const movies = parser.parse(
      'year;title;studios;producers;winner\n1990;"Hello, World";A Studio;"Jane Doe, and John Smith";YES\n1991;Next;A Studio;Jane Doe;\n',
    );

    expect(movies).toEqual([
      {
        year: 1990,
        title: 'Hello, World',
        studios: 'A Studio',
        producers: 'Jane Doe, and John Smith',
        winner: true,
      },
      {
        year: 1991,
        title: 'Next',
        studios: 'A Studio',
        producers: 'Jane Doe',
        winner: false,
      },
    ]);
  });

  it('throws when a required column is missing', () => {
    expect(() =>
      parser.parse('year;title;studios;winner\n1980;A;S;yes\n'),
    ).toThrow(/producers/);
  });

  it('throws when the year is not an integer', () => {
    expect(() =>
      parser.parse('year;title;studios;producers;winner\n1980.5;A;S;Ada;yes\n'),
    ).toThrow(/Invalid year/);
  });
});
