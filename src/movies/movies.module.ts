import { resolveMoviesCsvPath } from '@gra/config/paths';
import { MOVIES_CSV_PATH } from '@gra/database/database.constants';
import { DatabaseModule } from '@gra/database/database.module';
import { Module } from '@nestjs/common';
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
