import { Controller, Get, Query } from '@nestjs/common'
import { ApiOkResponse, ApiOperation } from '@nestjs/swagger'
import { FlatsQuery } from './flats.query.js'
import { FlatsService } from './flats.service.js'

@Controller('flats')
export class FlatsController {
  constructor(private readonly flats: FlatsService) {}

  @Get()
  @ApiOperation({ summary: 'Flats that are still listed, filtered, sorted and paginated' })
  @ApiOkResponse({ description: '{ total, items }' })
  find(@Query() query: FlatsQuery) {
    return this.flats.find(query)
  }
}
