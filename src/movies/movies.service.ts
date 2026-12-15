import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { MovieResponseDto } from './dto/movie.dto.js';
import { MoviesRepository } from './movies.repository.js';

/**
 * Reads the nominee and winner list.
 */
@Injectable()
export class MoviesService {
  /**
   * Receives the repository that reads every movie.
   * @returns A service the movies controller can call.
   * @example
   * const service = new MoviesService(moviesRepository);
   */
  constructor(private readonly moviesRepository: MoviesRepository) {}

  /**
   * Lists nominees and winners loaded at startup.
   * @returns Every movie, in seed order, as response DTOs.
   * @example
   * const movies = await moviesService.list();
   */
  async list(): Promise<MovieResponseDto[]> {
    return plainToInstance(MovieResponseDto, this.moviesRepository.findAll());
  }
}
