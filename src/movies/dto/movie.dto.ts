import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/** A worst-picture nominee or winner. */
export class MovieResponseDto {
  @ApiProperty({ description: 'Award year.', example: 1980 })
  @Expose()
  year!: number;

  @ApiProperty({ description: 'Film title.', example: "Can't Stop the Music" })
  @Expose()
  title!: string;

  @ApiProperty({
    description: 'Studios credited on the film.',
    example: 'Associated Film Distribution',
  })
  @Expose()
  studios!: string;

  @ApiProperty({
    description: 'Producers as stored in the CSV cell, before splitting.',
    example: 'Allan Carr',
  })
  @Expose()
  producers!: string;

  @ApiProperty({
    description: 'True when the film won worst picture.',
    example: true,
  })
  @Expose()
  winner!: boolean;
}
