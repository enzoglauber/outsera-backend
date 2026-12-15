import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { MovieResponseDto } from './dto/movie.dto.js';
import { MoviesService } from './movies.service.js';

/**
 * HTTP entry for worst-picture nominees and winners.
 */
@ApiTags('movies')
@Controller('movies')
export class MoviesController {
  /**
   * Receives the service that lists movies.
   * @returns A controller for `GET /movies`.
   * @example
   * const controller = new MoviesController(moviesService);
   */
  constructor(private readonly moviesService: MoviesService) {}

  /**
   * Lists worst-picture nominees and winners.
   * @returns Every seeded movie. `winner` is false for a nominee.
   * @example
   * const movies = await moviesController.list();
   */
  @Get()
  @ApiOperation({ summary: 'List worst-picture nominees and winners' })
  @ApiOkResponse({ type: MovieResponseDto, isArray: true })
  async list(): Promise<MovieResponseDto[]> {
    return this.moviesService.list();
  }
}
