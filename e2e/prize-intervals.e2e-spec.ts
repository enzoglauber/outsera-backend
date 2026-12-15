import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_MOVIES_CSV_PATH,
  resolveDatabasePath,
  resolveMoviesCsvPath,
  resolvePort,
} from '@gra/config/paths';
import { dropSeedDatabase, runDropSeedCli } from '@gra/database/drop-seed';
import { isEntrypoint, startIfEntrypoint } from '@gra/main';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from './create-app.js';

const fixture = (name: string): string => path.join('e2e', 'fixtures', name);

async function boot(
  csvPath: string | undefined,
  databasePath = ':memory:',
): Promise<INestApplication> {
  if (csvPath === undefined) {
    delete process.env.MOVIES_CSV_PATH;
  } else {
    process.env.MOVIES_CSV_PATH = csvPath;
  }
  process.env.DATABASE_PATH = databasePath;
  return createApp();
}

describe('prize intervals and movies', () => {
  let app: INestApplication | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
    delete process.env.MOVIES_CSV_PATH;
    delete process.env.DATABASE_PATH;
    delete process.env.PORT;
    process.argv = process.argv.filter((arg) => !arg.startsWith('--csv='));
  });

  it('matches the proposal seed', async () => {
    delete process.env.MOVIES_CSV_PATH;
    delete process.env.DATABASE_PATH;
    expect(resolveMoviesCsvPath(['node', 'main.js'])).toBe(
      DEFAULT_MOVIES_CSV_PATH,
    );
    expect(resolveDatabasePath()).toBe(':memory:');
    app = await createApp();

    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body).toEqual({
      min: [
        {
          producer: 'Joel Silver',
          interval: 1,
          previousWin: 1990,
          followingWin: 1991,
        },
      ],
      max: [
        {
          producer: 'Matthew Vaughn',
          interval: 13,
          previousWin: 2002,
          followingWin: 2015,
        },
      ],
    });

    const movies = await request(app.getHttpServer())
      .get('/api/movies')
      .expect(200);
    expect(movies.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Can't Stop the Music",
          winner: true,
          producers: 'Allan Carr',
        }),
        expect.objectContaining({
          title: 'Cruising',
          winner: false,
          studios: 'Lorimar Productions, United Artists',
        }),
      ]),
    );
    expect(
      movies.body.some((movie: { winner: boolean }) => movie.winner === false),
    ).toBe(true);

    const docs = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    expect(docs.body.paths['/api/producers/prize-intervals']).toBeDefined();
    expect(docs.body.paths['/api/movies']).toBeDefined();
  });

  it('reads the csv path from the command argument', async () => {
    delete process.env.MOVIES_CSV_PATH;
    process.env.DATABASE_PATH = ':memory:';
    const argv = ['node', 'main.js', `--csv=${fixture('single-win.csv')}`];
    expect(resolveMoviesCsvPath(argv)).toBe(fixture('single-win.csv'));
    process.argv = [...process.argv, `--csv=${fixture('single-win.csv')}`];
    app = await createApp();
    process.argv = process.argv.filter((arg) => !arg.startsWith('--csv='));

    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body.min).toEqual([
      { producer: 'Twice', interval: 3, previousWin: 2001, followingWin: 2004 },
    ]);
    expect(JSON.stringify(response.body)).not.toContain('Once');
  });

  it('includes every tie for the minimum and the maximum', async () => {
    app = await boot(fixture('tie.csv'));
    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body).toEqual({
      min: [
        { producer: 'Amy', interval: 1, previousWin: 1990, followingWin: 1991 },
        { producer: 'Zoe', interval: 1, previousWin: 1990, followingWin: 1991 },
      ],
      max: [
        {
          producer: 'Bea',
          interval: 20,
          previousWin: 1980,
          followingWin: 2000,
        },
        {
          producer: 'Cara',
          interval: 20,
          previousWin: 1980,
          followingWin: 2000,
        },
      ],
    });
  });

  it('treats two wins in the same year as interval zero', async () => {
    app = await boot(fixture('interval-zero.csv'));
    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body.min).toEqual([
      { producer: 'Pat', interval: 0, previousWin: 2000, followingWin: 2000 },
    ]);
    expect(response.body.max).toEqual(response.body.min);
  });

  it('omits a producer who won only once', async () => {
    app = await boot(fixture('single-win.csv'));
    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body).toEqual({
      min: [
        {
          producer: 'Twice',
          interval: 3,
          previousWin: 2001,
          followingWin: 2004,
        },
      ],
      max: [
        {
          producer: 'Twice',
          interval: 3,
          previousWin: 2001,
          followingWin: 2004,
        },
      ],
    });
  });

  it('uses only consecutive wins when a producer won three times', async () => {
    app = await boot(fixture('three-wins.csv'));
    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body).toEqual({
      min: [
        { producer: 'Pat', interval: 2, previousWin: 2000, followingWin: 2002 },
      ],
      max: [
        { producer: 'Pat', interval: 3, previousWin: 2002, followingWin: 2005 },
      ],
    });
  });

  it('puts the same producer in min and max for different pairs', async () => {
    app = await boot(fixture('same-producer.csv'));
    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body.min[0].producer).toBe('Pat');
    expect(response.body.max[0].producer).toBe('Pat');
    expect(response.body.min[0].interval).toBe(1);
    expect(response.body.max[0].interval).toBe(9);
  });

  it('splits producers on commas and and', async () => {
    app = await boot(fixture('comma-and.csv'));
    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body.min).toEqual([
      {
        producer: 'Jane Doe',
        interval: 1,
        previousWin: 1990,
        followingWin: 1991,
      },
    ]);
    expect(JSON.stringify(response.body)).not.toContain('John Smith');
  });

  it('keeps a comma that sits inside a quoted title', async () => {
    app = await boot(fixture('quoted-title.csv'));
    const movies = await request(app.getHttpServer())
      .get('/api/movies')
      .expect(200);
    expect(movies.body[0]).toMatchObject({
      title: 'Hello, World',
      studios: 'A Studio',
      winner: true,
    });
    const intervals = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(intervals.body.min).toEqual([
      { producer: 'Ada', interval: 2, previousWin: 1990, followingWin: 1992 },
    ]);
  });

  it('lists a nominee who did not win', async () => {
    app = await boot(fixture('nominee.csv'));
    const movies = await request(app.getHttpServer())
      .get('/api/movies')
      .expect(200);
    expect(movies.body).toEqual([
      {
        year: 2000,
        title: 'Won',
        studios: 'S',
        producers: 'Ada',
        winner: true,
      },
      {
        year: 2000,
        title: 'Lost',
        studios: 'S',
        producers: 'Bea',
        winner: false,
      },
      {
        year: 2003,
        title: 'Won Again',
        studios: 'S',
        producers: 'Ada',
        winner: true,
      },
    ]);
    const intervals = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(intervals.body.min).toEqual([
      { producer: 'Ada', interval: 3, previousWin: 2000, followingWin: 2003 },
    ]);
  });

  it('returns empty lists for an empty csv', async () => {
    app = await boot(fixture('empty.csv'));
    const intervals = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    const movies = await request(app.getHttpServer())
      .get('/api/movies')
      .expect(200);
    expect(intervals.body).toEqual({ min: [], max: [] });
    expect(movies.body).toEqual([]);
  });

  it('returns empty lists for a header without data rows', async () => {
    app = await boot(fixture('header-only.csv'));
    const intervals = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(intervals.body).toEqual({ min: [], max: [] });
  });

  it('does not start when the csv is missing', async () => {
    await expect(boot(fixture('does-not-exist.csv'))).rejects.toThrow(
      /Unable to read movies CSV/,
    );
  });

  it('does not start when the csv path is a directory', async () => {
    await expect(boot(fixture('unreadable-dir'))).rejects.toThrow(
      /Unable to read movies CSV/,
    );
  });

  it('does not start when a required column is missing', async () => {
    await expect(boot(fixture('missing-column.csv'))).rejects.toThrow(
      /producers/,
    );
  });

  it('does not start when a year is invalid', async () => {
    await expect(boot(fixture('invalid-year.csv'))).rejects.toThrow(
      /Invalid year/,
    );
  });

  it('ignores a blank producer left by the split', async () => {
    app = await boot(fixture('blank-producer.csv'));
    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(response.body).toEqual({
      min: [
        { producer: 'Ada', interval: 1, previousWin: 2001, followingWin: 2002 },
      ],
      max: [
        { producer: 'Ada', interval: 1, previousWin: 2001, followingWin: 2002 },
      ],
    });
  });

  it('orders tied intervals by the earlier win and then by name', async () => {
    app = await boot(fixture('stable-order.csv'));
    const response = await request(app.getHttpServer())
      .get('/api/producers/prize-intervals')
      .expect(200);
    expect(
      response.body.min.map((item: { producer: string }) => item.producer),
    ).toEqual(['Amy', 'Zoe']);
  });

  it('covers process entry helpers used by the server and the drop script', async () => {
    expect(resolveMoviesCsvPath(['node', '--csv='])).toBe(
      DEFAULT_MOVIES_CSV_PATH,
    );
    expect(resolvePort({})).toBe(3000);
    expect(resolvePort({ PORT: '0' })).toBe(0);
    expect(isEntrypoint('', 'file:///tmp/main.js')).toBe(false);
    expect(isEntrypoint('nope.js', 'file:///tmp/main.js')).toBe(false);
    const moduleUrl = 'file:///tmp/outsera-e2e-entry.js';
    expect(isEntrypoint(fileURLToPath(moduleUrl), moduleUrl)).toBe(true);
    expect(
      isEntrypoint(fileURLToPath(moduleUrl).replace(/\.js$/, ''), moduleUrl),
    ).toBe(true);
    await expect(startIfEntrypoint('', moduleUrl)).resolves.toBeUndefined();
    process.env.PORT = '0';
    delete process.env.MOVIES_CSV_PATH;
    delete process.env.DATABASE_PATH;
    const running = await startIfEntrypoint(
      fileURLToPath(moduleUrl),
      moduleUrl,
    );
    expect(existsSync(DEFAULT_MOVIES_CSV_PATH)).toBe(true);
    await running?.close();

    expect(() => dropSeedDatabase(':memory:')).not.toThrow();
    expect(() =>
      dropSeedDatabase(path.join(tmpdir(), 'absent-outsera.sqlite')),
    ).not.toThrow();
    runDropSeedCli('', moduleUrl);
    runDropSeedCli(path.join(tmpdir(), 'other.js'), moduleUrl);
    delete process.env.DATABASE_PATH;
    expect(() =>
      runDropSeedCli(fileURLToPath(moduleUrl), moduleUrl),
    ).not.toThrow();
  });

  it('keeps a file database only until the process closes it', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'outsera-file-db-'));
    const databasePath = path.join(directory, 'movies.sqlite');
    process.env.DATABASE_PATH = databasePath;
    expect(resolveDatabasePath()).toBe(databasePath);
    app = await boot(fixture('empty.csv'), databasePath);
    expect(existsSync(databasePath)).toBe(true);
  });
});
