import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { MovieInsert, MovieRow } from '../database/movie.schema.js';
import { movies } from '../database/movie.schema.js';
import { SqliteDatabase } from '../database/sqlite-database.js';

/** Winning row used by the prize-interval calculation. */
export type WinningMovie = {
  year: number;
  producers: string;
};

/**
 * Reads and replaces movie rows. Prize intervals ask this class only for wins.
 */
@Injectable()
export class MoviesRepository {
  /**
   * Stores the database handle used for movie reads and the seed write.
   * @returns A repository bound to the application database.
   * @example
   * const repository = new MoviesRepository(sqliteDatabase);
   */
  constructor(private readonly database: SqliteDatabase) {}

  /**
   * Replaces every movie with the latest CSV load.
   * An empty list leaves the table empty.
   * @returns Nothing.
   * @example
   * moviesRepository.replaceAll([{ year: 1980, title: 'Title', studios: 'Studio', producers: 'Ada', winner: true }]);
   */
  replaceAll(rows: readonly MovieInsert[]): void {
    const replace = this.database.sqlite.transaction(
      (moviesToInsert: readonly MovieInsert[]) => {
        this.database.sqlite.prepare('DELETE FROM movies').run();
        if (moviesToInsert.length === 0) {
          return;
        }

        this.database.db
          .insert(movies)
          .values([...moviesToInsert])
          .run();
      },
    );

    replace(rows);
  }

  /**
   * Reads winning films in insertion order.
   * @returns Year and raw producers cell for each winner.
   * @example
   * const wins = moviesRepository.findWins();
   */
  findWins(): WinningMovie[] {
    return this.database.db
      .select({ year: movies.year, producers: movies.producers })
      .from(movies)
      .where(eq(movies.winner, true))
      .orderBy(movies.id)
      .all();
  }

  /**
   * Reads nominees and winners in insertion order.
   * @returns Every movie stored by the seed.
   * @example
   * const movies = moviesRepository.findAll();
   */
  findAll(): MovieRow[] {
    return this.database.db
      .select({
        year: movies.year,
        title: movies.title,
        studios: movies.studios,
        producers: movies.producers,
        winner: movies.winner,
      })
      .from(movies)
      .orderBy(movies.id)
      .all();
  }
}
