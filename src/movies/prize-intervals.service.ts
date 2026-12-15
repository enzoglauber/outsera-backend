import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { PrizeIntervalsResponseDto } from './dto/prize-interval.dto.js';
import { MoviesRepository } from './movies.repository.js';
import { calculatePrizeIntervals, type ProducerWin } from './prize-interval.js';
import { splitProducers } from './producer-names.js';

/**
 * Turns winning rows into the min and max prize-interval response.
 */
@Injectable()
export class PrizeIntervalsService {
  /**
   * Receives the repository that reads winning films.
   * @returns A service the prize-interval controller can call.
   * @example
   * const service = new PrizeIntervalsService(moviesRepository);
   */
  constructor(private readonly moviesRepository: MoviesRepository) {}

  /**
   * Calculates the shortest and longest consecutive win gaps.
   * @returns Min and max intervals, with every tie, as the response DTO.
   * @example
   * const body = await prizeIntervalsService.getPrizeIntervals();
   */
  async getPrizeIntervals(): Promise<PrizeIntervalsResponseDto> {
    const wins = this.toProducerWins(this.moviesRepository.findWins());
    return plainToInstance(
      PrizeIntervalsResponseDto,
      calculatePrizeIntervals(wins),
    );
  }

  /**
   * Gives each producer named on a winning row that row's year.
   * @returns One win per producer. Blank names are already removed.
   * @example
   * const wins = prizeIntervalsService.toProducerWins([{ year: 1990, producers: 'Ada and Bo' }]);
   */
  private toProducerWins(
    rows: readonly { year: number; producers: string }[],
  ): ProducerWin[] {
    return rows.flatMap((row) =>
      splitProducers(row.producers).map((producer) => ({
        producer,
        year: row.year,
      })),
    );
  }
}
