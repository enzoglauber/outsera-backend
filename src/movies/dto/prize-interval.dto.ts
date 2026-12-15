import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

/** One consecutive pair of wins for a producer. */
export class PrizeIntervalDto {
  @ApiProperty({
    description: 'Producer who won both years.',
    example: 'Producer 1',
  })
  @Expose()
  producer!: string;

  @ApiProperty({
    description:
      'Years between the two consecutive wins. Zero when both wins are in the same year.',
    example: 1,
  })
  @Expose()
  interval!: number;

  @ApiProperty({
    description: 'Year of the earlier win in the pair.',
    example: 2008,
  })
  @Expose()
  previousWin!: number;

  @ApiProperty({
    description: 'Year of the later win in the pair.',
    example: 2009,
  })
  @Expose()
  followingWin!: number;
}

/** Shortest and longest consecutive prize gaps. */
export class PrizeIntervalsResponseDto {
  @ApiProperty({
    description: 'Shortest consecutive win gaps. Every tie is included.',
    type: [PrizeIntervalDto],
  })
  @Expose()
  @Type(() => PrizeIntervalDto)
  min!: PrizeIntervalDto[];

  @ApiProperty({
    description: 'Longest consecutive win gaps. Every tie is included.',
    type: [PrizeIntervalDto],
  })
  @Expose()
  @Type(() => PrizeIntervalDto)
  max!: PrizeIntervalDto[];
}
