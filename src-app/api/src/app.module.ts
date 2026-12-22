import { Module } from '@nestjs/common'
import { DbModule } from './db.js'
import { FlatsController } from './flats/flats.controller.js'
import { FlatsService } from './flats/flats.service.js'

@Module({
  imports: [DbModule],
  controllers: [FlatsController],
  providers: [FlatsService],
})
export class AppModule {}
