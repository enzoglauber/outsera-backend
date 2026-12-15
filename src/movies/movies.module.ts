import { Module } from '@nestjs/common';
import { resolveMoviesCsvPath } from '../config/paths.js';
import { MOVIES_CSV_PATH } from '../database/database.constants.js';
import { DatabaseModule } from '../database/database.module.js';
import { CsvMovieParser } from './csv-movie.parser.js';
import { MoviesController } from './movies.controller.js';
import { MoviesRepository } from './movies.repository.js';
import { MoviesService } from './movies.service.js';
import { MoviesSeedService } from './movies-seed.service.js';
import { PrizeIntervalsController } from './prize-intervals.controller.js';
import { PrizeIntervalsService } from './prize-intervals.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [PrizeIntervalsController, MoviesController],
  providers: [
    {
      provide: MOVIES_CSV_PATH,
      useFactory: (): string => resolveMoviesCsvPath(),
    },
    CsvMovieParser,
    MoviesRepository,
    MoviesSeedService,
    PrizeIntervalsService,
    MoviesService,
  ],
  exports: [MOVIES_CSV_PATH],
})
export class MoviesModule {}
