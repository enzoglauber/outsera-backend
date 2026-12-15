import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/** Worst-picture nominees and winners loaded from the movies CSV. */
export const movies = sqliteTable('movies', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  year: integer('year').notNull(),
  title: text('title').notNull(),
  studios: text('studios').notNull(),
  producers: text('producers').notNull(),
  winner: integer('winner', { mode: 'boolean' }).notNull(),
});

/** Row written into `movies` while seeding. */
export type MovieInsert = {
  year: number;
  title: string;
  studios: string;
  producers: string;
  winner: boolean;
};

/** Movie returned by the list resource. */
export type MovieRow = MovieInsert;
