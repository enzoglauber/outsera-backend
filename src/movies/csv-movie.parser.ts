import { Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';
import type { MovieInsert } from '../database/movie.schema.js';

const REQUIRED_COLUMNS = [
  'year',
  'title',
  'studios',
  'producers',
  'winner',
] as const;

/**
 * Parses the semicolon-separated movies CSV with `csv-parse`.
 * Titles and producer cells may be quoted and may contain commas.
 */
@Injectable()
export class CsvMovieParser {
  /**
   * Turns CSV text into movie rows.
   * A blank file yields an empty list. A header missing a required column throws.
   * @returns Movies ready to insert. Winner is true only when the cell is `yes`.
   * @example
   * const movies = parser.parse('year;title;studios;producers;winner\\n1980;Title;Studio;Ada;yes');
   */
  parse(content: string): MovieInsert[] {
    const trimmed = content.trim();
    if (trimmed.length === 0) {
      return [];
    }

    const headerLine = trimmed.split(/\r?\n/, 1)[0] as string;
    this.assertHeader(this.readHeader(headerLine));
    const records = parse(trimmed, {
      bom: true,
      columns: true,
      delimiter: ';',
      skip_empty_lines: true,
      trim: true,
    }) as Record<string, string>[];

    return records.map((record) => this.mapRecord(record));
  }

  /**
   * Reads the header cells from the first CSV line.
   * @returns Column names in file order.
   * @example
   * const header = parser.readHeader('year;title;studios;producers;winner');
   */
  private readHeader(headerLine: string): string[] {
    const rows = parse(headerLine, {
      bom: true,
      delimiter: ';',
      trim: true,
    }) as string[][];

    return rows[0] as string[];
  }

  /**
   * Rejects a header that does not contain every required column.
   * @returns Nothing when `year`, `title`, `studios`, `producers`, and `winner` are present.
   * @example
   * parser.assertHeader(['year', 'title', 'studios', 'producers', 'winner']);
   */
  private assertHeader(header: string[]): void {
    for (const column of REQUIRED_COLUMNS) {
      if (!header.includes(column)) {
        throw new Error(`Movies CSV is missing the "${column}" column`);
      }
    }
  }

  /**
   * Maps one CSV record into a movie insert.
   * @returns The movie row. `winner` is true only for `yes`.
   * @example
   * const movie = parser.mapRecord({ year: '1980', title: 'Title', studios: 'Studio', producers: 'Ada', winner: 'yes' });
   */
  private mapRecord(record: Record<string, string>): MovieInsert {
    const rawYear = record.year.trim();
    if (!/^-?\d+$/.test(rawYear)) {
      throw new Error(`Invalid year "${record.year}"`);
    }

    return {
      year: Number(rawYear),
      title: record.title,
      studios: record.studios,
      producers: record.producers,
      winner: record.winner.toLowerCase() === 'yes',
    };
  }
}
