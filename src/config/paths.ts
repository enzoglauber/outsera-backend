import path from 'node:path';

/** Default seed shipped with the proposal, relative to the process working directory. */
export const DEFAULT_MOVIES_CSV_PATH = path.join(
  'db',
  'seed',
  '1797340632412_Movielist.csv.txt',
);

/**
 * Resolves which movies CSV to load.
 * A `--csv=` argument wins, then `MOVIES_CSV_PATH`, then the proposal seed.
 * @returns Path to the CSV file.
 * @example
 * const csvPath = resolveMoviesCsvPath(['node', 'main.js', '--csv=e2e/fixtures/tie.csv']);
 */
export function resolveMoviesCsvPath(
  argv: readonly string[] = process.argv,
): string {
  const fromArg = argv
    .find((arg) => arg.startsWith('--csv='))
    ?.slice('--csv='.length)
    .trim();
  if (fromArg) {
    return fromArg;
  }

  const fromEnv = process.env.MOVIES_CSV_PATH?.trim();
  if (fromEnv) {
    return fromEnv;
  }

  return DEFAULT_MOVIES_CSV_PATH;
}

/**
 * Resolves the SQLite database location.
 * An empty `DATABASE_PATH` keeps the database in process memory.
 * @returns A filesystem path or `:memory:`.
 * @example
 * const databasePath = resolveDatabasePath();
 */
export function resolveDatabasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (!configured) {
    return ':memory:';
  }

  return configured;
}

/**
 * Resolves the HTTP port.
 * A blank `PORT` falls back to 3000.
 * @returns Port number passed to the HTTP adapter.
 * @example
 * const port = resolvePort({ PORT: '3000' });
 */
export function resolvePort(env: NodeJS.ProcessEnv = process.env): number {
  const raw = env.PORT?.trim();
  if (!raw) {
    return 3000;
  }

  return Number(raw);
}
