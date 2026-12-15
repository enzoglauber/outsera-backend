import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrizeIntervalsResponseDto } from './dto/prize-interval.dto.js';
import { PrizeIntervalsService } from './prize-intervals.service.js';

/**
 * HTTP entry for consecutive prize intervals.
 */
@ApiTags('producers')
@Controller('producers')
export class PrizeIntervalsController {
  /**
   * Receives the service that calculates prize intervals.
   * @returns A controller for `GET /producers/prize-intervals`.
   * @example
   * const controller = new PrizeIntervalsController(prizeIntervalsService);
   */
  constructor(private readonly prizeIntervalsService: PrizeIntervalsService) {}

  /**
   * Returns the shortest and longest gaps between consecutive producer wins.
   * @returns Min and max intervals. Both lists include ties.
   * @example
   * const body = await prizeIntervalsController.getPrizeIntervals();
   */
  @Get('prize-intervals')
  @ApiOperation({
    summary: 'Shortest and longest gaps between consecutive producer wins',
  })
  @ApiOkResponse({ type: PrizeIntervalsResponseDto })
  async getPrizeIntervals(): Promise<PrizeIntervalsResponseDto> {
    return this.prizeIntervalsService.getPrizeIntervals();
  }
}
