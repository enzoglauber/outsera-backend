import { readFile } from 'node:fs/promises';
import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import { MOVIES_CSV_PATH } from '../database/database.constants.js';
import { CsvMovieParser } from './csv-movie.parser.js';
import { MoviesRepository } from './movies.repository.js';

/**
 * Loads the movies CSV into SQLite when the application starts.
 */
@Injectable()
export class MoviesSeedService implements OnModuleInit {
  /**
   * Receives the CSV path, parser, and repository used during startup.
   * @returns A seed service that runs from `onModuleInit`.
   * @example
   * const seed = new MoviesSeedService('db/seed/movies.csv', parser, repository);
   */
  constructor(
    @Inject(MOVIES_CSV_PATH) private readonly csvPath: string,
    private readonly parser: CsvMovieParser,
    private readonly repository: MoviesRepository,
  ) {}

  /**
   * Reads the CSV and replaces the movies table with its rows.
   * A missing or unreadable file, or a file without the expected columns, stops startup.
   * @returns Nothing after the table matches the file.
   * @example
   * await moviesSeedService.onModuleInit();
   */
  async onModuleInit(): Promise<void> {
    let content: string;
    try {
      content = await readFile(this.csvPath, 'utf8');
    } catch (error) {
      throw new Error(
        `Unable to read movies CSV at ${this.csvPath}: ${String(error)}`,
      );
    }

    this.repository.replaceAll(this.parser.parse(content));
  }
}
