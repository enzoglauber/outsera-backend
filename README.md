# Golden Raspberry Awards — Worst Picture API

REST API for worst-picture nominees, winners, and the gap between consecutive wins of the same producer.

## Install

```bash
npm install
```

## Run

```bash
npm start
```

On startup the app reads the proposal CSV at `db/seed/1797340632412_Movielist.csv.txt` and loads it into SQLite in memory. No external database, Docker, or database server is required.

- `GET /api/movies` lists nominees and winners.
- `GET /api/producers/prize-intervals` returns the shortest and longest gaps between consecutive wins.
- Swagger UI is at `/api/docs`. The OpenAPI document is at `/api/docs-json`.

The CSV is semicolon-separated. Quoted titles and producer cells may contain commas. Another file can be loaded with `MOVIES_CSV_PATH` or `--csv=path`. A file-backed database is used only when `DATABASE_PATH` is set; the default is `:memory:`.

## Tests

The suite the challenge asks for is the HTTP suite. It boots Nest in memory and calls the routes with Supertest, without opening a port. The unit suite covers the same interval and CSV branches.

```bash
npm run test:e2e
npm run test:e2e:cov
npm test
npm run test:cov
```

Both coverage commands fail if statements, branches, functions, or lines drop below 100%.

![Coverage report at 100% for statements, branches, functions, and lines](github/coverage.png)

## Reset the seed

`npm run db:drop` drops the `movies` table. When `DATABASE_PATH` points at a file, the script also deletes that file. An in-memory database is left untouched because it already disappears with the process.

## Generate the TypeScript client

Start the API, then:

```bash
npm run openapi:client
```

`@hey-api/openapi-ts` reads `/api/docs-json` and writes a client under `generated/client`. The generated client documents the contract. It does not replace the HTTP tests.

## What each piece is for

- NestJS (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`) hosts the modules, dependency injection, and the `/api` prefix.
- `@nestjs/swagger` publishes `/api/docs` and `/api/docs-json`. The response DTO is the contract.
- Drizzle and `better-sqlite3` define the movies table and keep it in memory. The `CREATE TABLE` statement comes from the Drizzle schema at startup.
- `csv-parse` reads the CSV, including quoted fields.
- `class-transformer` and `ClassSerializerInterceptor` shape the JSON. `ValidationPipe` runs with `whitelist` and `transform`.
- Biome formats and lints. Vitest runs the unit and HTTP suites.

## Left out

Postgres, Docker, JWT, and Playwright are not part of this project.

## AI logs

Each request to the coding agent is one JSON file in `docs/ai-logs/`. The file name is the request time in UTC: `YYYY-MM-DDTHH-mm-ssZ.json`.
