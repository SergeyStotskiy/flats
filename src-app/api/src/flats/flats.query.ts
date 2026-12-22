import { ApiPropertyOptional } from '@nestjs/swagger'
import { Transform, Type } from 'class-transformer'
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'

export const FLAGS = ['ren', 'raw', 'gas', 'gen', 'brick', 'notlast', 'geo', 'photos', 'chk'] as const
export const SORTS = ['score', 'price', 'pm', 'area', 'date'] as const

/** The query string of GET /flats. Anything not listed here is rejected with 400. */
export class FlatsQuery {
  @ApiPropertyOptional({ enum: [2, 3] })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  rooms?: number

  @ApiPropertyOptional({ description: 'exact district name' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  district?: string

  @ApiPropertyOptional({ description: 'US dollars' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPrice?: number

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(99)
  floorMin?: number

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(99)
  floorMax?: number

  @ApiPropertyOptional({ description: 'fewest floors in the building; unknown is kept' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(99)
  floorsMin?: number

  @ApiPropertyOptional({ description: 'published within the last N days' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3650)
  days?: number

  @ApiPropertyOptional({ description: 'part of the name or note' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string

  @ApiPropertyOptional({ enum: FLAGS, isArray: true, description: 'comma separated; all must hold' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',').filter(Boolean) : value))
  @IsIn(FLAGS, { each: true })
  flags?: (typeof FLAGS)[number][]

  @ApiPropertyOptional({ enum: SORTS, default: 'score' })
  @IsOptional()
  @IsIn(SORTS)
  sort: (typeof SORTS)[number] = 'score'

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'desc'

  @ApiPropertyOptional({ default: 20, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit: number = 20

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset: number = 0
}
